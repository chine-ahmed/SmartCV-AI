import type { CVData } from '../types'
import { listFr } from './analyze'
import { cvToText, findSkills, keywords, normalize } from './text'

export type MatchResult = {
  score: number
  matchedSkills: string[]
  missingSkills: string[]
  matchedKeywords: string[]
  missingKeywords: string[]
  yearsRequired: number | null
  suggestedTitle: string
  tailoredSummary: string
  reorderedSkills: string[]
  recommendations: string[]
}

export function matchJob(cv: CVData, offer: string, poste = ''): MatchResult {
  const cvText = cvToText(cv)
  const cvNorm = normalize(cvText)
  const offerSkills = findSkills(offer)
  const cvSkills = new Set(findSkills(cvText).map((s) => s.name))
  const matchedSkills = offerSkills.filter((s) => cvSkills.has(s.name)).map((s) => s.name)
  const missingSkills = offerSkills.filter((s) => !cvSkills.has(s.name)).map((s) => s.name)

  const skillAliases = new Set(offerSkills.flatMap((s) => s.aliases.map(normalize)))
  const kws = keywords(offer, 20).filter((k) => !skillAliases.has(k))
  const matchedKeywords = kws.filter((k) => cvNorm.includes(k))
  const missingKeywords = kws.filter((k) => !cvNorm.includes(k)).slice(0, 10)

  const skillRatio = offerSkills.length ? matchedSkills.length / offerSkills.length : 0.5
  const kwRatio = kws.length ? matchedKeywords.length / kws.length : 0.5
  let score = Math.round(skillRatio * 75 + kwRatio * 25)

  const yearsMatch = normalize(offer).match(/(\d+)\s*(?:a|\+)?\s*(?:\d+\s*)?(?:ans|annees|years)/)
  const yearsRequired = yearsMatch ? Number(yearsMatch[1]) : null
  const recommendations: string[] = []
  if (yearsRequired && yearsRequired > cv.experiences.length * 1.5) {
    score = Math.max(0, score - 8)
    recommendations.push(
      `L\u2019offre demande environ ${yearsRequired} an(s) d\u2019expérience : valorisez vos stages, projets et missions freelance comme expérience pratique.`,
    )
  }
  score = Math.max(0, Math.min(100, score))

  if (missingSkills.length) {
    recommendations.push(
      `Si vous maîtrisez ${listFr(missingSkills.slice(0, 4))}, ajoutez-les explicitement à vos compétences : les logiciels ATS cherchent ces mots exacts.`,
    )
  }
  if (missingKeywords.length) {
    recommendations.push(
      `Intégrez naturellement ces termes de l\u2019offre dans vos descriptions : ${missingKeywords.slice(0, 6).join(', ')}.`,
    )
  }
  if (matchedSkills.length) {
    recommendations.push(`Mettez en avant en priorité : ${listFr(matchedSkills.slice(0, 5))}. Ce sont vos meilleurs atouts pour ce poste.`)
  }
  recommendations.push('Adaptez votre titre de CV pour reprendre l\u2019intitulé exact du poste.')

  const suggestedTitle = poste.trim() || guessTitle(offer) || cv.titre
  const top = matchedSkills.length ? matchedSkills.slice(0, 4) : cv.competences.slice(0, 4)
  const tailoredSummary = `${suggestedTitle} ${cv.formations[0] ? `issu(e) d\u2019une formation en ${cv.formations[0].diplome}` : 'motivé(e)'}, avec une solide maîtrise de ${listFr(top)}. ${
    cv.experiences[0]
      ? `Mon expérience de ${cv.experiences[0].poste}${cv.experiences[0].entreprise ? ` chez ${cv.experiences[0].entreprise}` : ''} m\u2019a permis de livrer des résultats concrets et mesurables.`
      : 'Mes projets académiques et personnels m\u2019ont permis de livrer des résultats concrets.'
  } Je souhaite mettre ces compétences au service de vos enjeux${missingKeywords[0] ? `, notamment autour de ${missingKeywords.slice(0, 2).join(' et ')}` : ''}.`

  const matchedSet = new Set(matchedSkills.map(normalize))
  const reorderedSkills = [...cv.competences].sort((a, b) => {
    const am = matchedSet.has(normalize(a)) || findSkills(a).some((s) => matchedSkills.includes(s.name))
    const bm = matchedSet.has(normalize(b)) || findSkills(b).some((s) => matchedSkills.includes(s.name))
    return Number(bm) - Number(am)
  })

  return {
    score,
    matchedSkills,
    missingSkills,
    matchedKeywords,
    missingKeywords,
    yearsRequired,
    suggestedTitle,
    tailoredSummary,
    reorderedSkills,
    recommendations,
  }
}

function guessTitle(offer: string) {
  const firstLine = offer
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 3 && l.length < 70)
  return firstLine ? firstLine.replace(/^(poste|intitule|titre)\s*:\s*/i, '') : ''
}
