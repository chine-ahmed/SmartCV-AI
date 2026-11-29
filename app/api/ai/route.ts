import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { matchJob } from '@/lib/ai/match'
import { generateWithGemini } from '@/lib/ai/llm'
import { takeRateLimit } from '@/lib/ai/rate-limit'
import { getProfileData, normalizeProfileData } from '@/lib/profile-data'

export const runtime = 'nodejs'
export const maxDuration = 30

const stringField = (value: unknown, maxLength: number) => (typeof value === 'string' ? value.trim().slice(0, maxLength) : '')

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ error: 'Format de requête invalide.' }, { status: 415 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return NextResponse.json({ error: 'Connectez-vous pour utiliser cet outil.' }, { status: 401 })
  if (!session.user.emailVerified) return NextResponse.json({ error: 'Vérifiez votre adresse e-mail avant de continuer.' }, { status: 403 })
  if (!takeRateLimit(`ai:${session.user.id}`, 12, 60_000)) {
    return NextResponse.json({ error: 'Trop de demandes. Réessayez dans une minute.' }, { status: 429 })
  }

  const raw = await request.text()
  if (raw.length > 24_000) return NextResponse.json({ error: 'La demande est trop volumineuse.' }, { status: 413 })

  let body: Record<string, unknown>
  try {
    const parsed = JSON.parse(raw) as unknown
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('invalid')
    body = parsed as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Données invalides.' }, { status: 400 })
  }

  try {
    const task = body.task
    const identity = {
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone,
      city: session.user.city,
      jobTitle: session.user.jobTitle,
    }
    const profile = await getProfileData(session.user.id, identity)
    const draftProfile = task === 'summary'
      ? normalizeProfileData({ ...profile, cv: body.cv }, identity)
      : null
    const cv = draftProfile?.cv ?? profile.cv
    const cvContext = JSON.stringify({
      ...cv,
      photo: cv.photo ? '[photo de profil]' : '',
    }).slice(0, 9_000)
    const hasProfessionalDetails = Boolean(
      cv.resume.trim() ||
        cv.competences.length ||
        cv.experiences.length ||
        cv.formations.length ||
        cv.projets.length,
    )
    if (task !== 'bullets' && !hasProfessionalDetails) {
      return NextResponse.json({ error: 'Complétez au moins une rubrique de votre CV avant de générer du contenu.' }, { status: 400 })
    }

    let text: string

    if (task === 'summary') {
      text = await generateWithGemini({
        system: 'Tu es un conseiller carrière francophone. Rédige en français, sans inventer de faits, chiffres, diplômes ou expériences. Retourne uniquement le résumé final, 3 à 4 phrases, prêt à coller dans un CV.',
        prompt: `À partir de ce profil, rédige un résumé professionnel précis et naturel.\n\nProfil : ${cvContext}`,
        maxOutputTokens: 350,
      })
    } else if (task === 'bullets') {
      const source = stringField(body.text, 5_000)
      if (!source) return NextResponse.json({ error: 'Ajoutez d’abord une description.' }, { status: 400 })
      text = await generateWithGemini({
        system: 'Tu es un coach CV francophone. Améliore les réalisations sans inventer de faits, chiffres, outils ou résultats. Garde une réalisation par ligne, commence par un verbe d’action, et ne retourne que les lignes réécrites avec des tirets.',
        prompt: `Réécris ces réalisations en conservant leur sens.\n\n${source}`,
        maxOutputTokens: 550,
      })
    } else if (task === 'letter') {
      const input = typeof body.input === 'object' && body.input !== null ? body.input as Record<string, unknown> : {}
      const entreprise = stringField(input.entreprise, 160)
      const poste = stringField(input.poste, 160)
      const destinataire = stringField(input.destinataire, 160)
      const offre = stringField(input.offre, 5_000)
      const ton = ['formel', 'enthousiaste', 'concis'].includes(String(input.ton)) ? String(input.ton) : 'formel'
      if (!entreprise && !poste) return NextResponse.json({ error: 'Indiquez au moins l’entreprise ou le poste.' }, { status: 400 })
      text = await generateWithGemini({
        system: `Tu es un conseiller carrière francophone. Rédige une lettre de motivation ${ton} en français, personnalisée et professionnelle. N’invente aucune expérience, compétence ou réalisation. Réponds uniquement avec la lettre, sans commentaire ni bloc de code.`,
        prompt: `Candidat (CV) : ${cvContext}\nEntreprise : ${entreprise || 'non précisée'}\nPoste : ${poste || 'à préciser'}\nDestinataire : ${destinataire || 'Madame, Monsieur'}\nExtrait de l’offre : ${offre || 'non fourni'}`,
        maxOutputTokens: 900,
      })
    } else if (task === 'match') {
      const offer = stringField(body.offer, 8_000)
      const poste = stringField(body.poste, 180)
      if (offer.length < 40) return NextResponse.json({ error: 'Collez une offre d’au moins 40 caractères.' }, { status: 400 })
      const result = matchJob(profile.cv, offer, poste)
      const tailoredSummary = await generateWithGemini({
        system: 'Tu es un conseiller carrière francophone. Écris un résumé de CV ciblé sur l’offre, en 3 à 4 phrases. N’ajoute aucune compétence, expérience ou statistique absente du CV. Réponds uniquement par le résumé.',
        prompt: `CV : ${cvContext}\nOffre : ${offer}\nTitre souhaité : ${result.suggestedTitle || poste || 'à déterminer'}\nCompétences pertinentes déjà présentes : ${result.matchedSkills.join(', ') || 'aucune détectée'}`,
        maxOutputTokens: 400,
      })
      return NextResponse.json({ result: { ...result, tailoredSummary } })
    } else {
      return NextResponse.json({ error: 'Outil IA inconnu.' }, { status: 400 })
    }

    if (!text) return NextResponse.json({ error: 'L’IA n’a pas produit de réponse. Réessayez.' }, { status: 502 })
    return NextResponse.json({ text })
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    console.error('[SmartCV] AI request failed:', message)
    const missingKey = !process.env.GEMINI_API_KEY
    return NextResponse.json(
      { error: missingKey ? 'Le service IA n’est pas configuré.' : 'Le service IA est momentanément indisponible.' },
      { status: missingKey ? 503 : 502 },
    )
  }
}
