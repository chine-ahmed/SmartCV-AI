import type { CVData } from '../types'
import { ACTION_VERBS, WEAK_PHRASES, findSkills, normalize } from './text'

export type SectionScore = {
  key: string
  label: string
  score: number
  max: number
  tips: string[]
}

export type Analysis = {
  score: number
  grade: 'Excellent' | 'Très bon' | 'Bon' | 'À améliorer' | 'Incomplet'
  sections: SectionScore[]
  strengths: string[]
  improvements: string[]
  stats: { words: number; actionVerbs: number; numbers: number; skills: number }
}

export function analyzeCV(cv: CVData): Analysis {
  const sections: SectionScore[] = []
  const strengths: string[] = []

  {
    const tips: string[] = []
    let s = 0
    if (cv.email) s += 3
    else tips.push('Ajoutez une adresse e-mail professionnelle.')
    if (cv.telephone) s += 3
    else tips.push('Ajoutez un numéro de téléphone.')
    if (cv.ville) s += 2
    else tips.push('Indiquez votre ville : les recruteurs filtrent souvent par localisation.')
    if (cv.linkedin || cv.site) s += 2
    else tips.push('Ajoutez votre profil LinkedIn ou un portfolio.')
    if (s === 10) strengths.push('Coordonnées complètes et faciles à trouver.')
    sections.push({ key: 'contact', label: 'Coordonnées', score: s, max: 10, tips })
  }

  {
    const tips: string[] = []
    let s = 0
    if (cv.titre) s += 5
    else tips.push('Ajoutez un titre professionnel clair (ex. « Développeur Web Junior »).')
    const len = cv.resume.trim().length
    if (len === 0) tips.push('Rédigez un résumé de 3 à 4 phrases présentant votre valeur ajoutée.')
    else if (len < 120) {
      s += 3
      tips.push('Votre résumé est trop court : visez 200 à 600 caractères.')
    } else if (len <= 700) {
      s += 10
      strengths.push('Résumé professionnel d\u2019une longueur idéale.')
    } else {
      s += 6
      tips.push('Votre résumé est long : condensez-le pour aller à l\u2019essentiel.')
    }
    sections.push({ key: 'resume', label: 'Titre & résumé', score: s, max: 15, tips })
  }

  const allDescriptions = cv.experiences.map((e) => e.description).join('\n')
  const normDesc = normalize(allDescriptions)
  const actionVerbs = ACTION_VERBS.filter((v) => normDesc.includes(v)).length
  const numbers = (allDescriptions.match(/\d+\s?(%|k|€|dt|tnd|clients|utilisateurs|users|projets|\+)?/gi) || []).length

  {
    const tips: string[] = []
    let s = 0
    const n = cv.experiences.length
    if (n === 0) tips.push('Ajoutez au moins une expérience : stage, freelance, projet associatif ou bénévolat.')
    else s += n >= 2 ? 13 : 9
    const withDesc = cv.experiences.filter((e) => e.description.trim().length > 40).length
    if (n > 0 && withDesc === n) s += 4
    else if (n > 0) tips.push('Décrivez chaque expérience avec 2 à 4 réalisations concrètes.')
    if (numbers >= 2) {
      s += 4
      strengths.push('Réalisations quantifiées (chiffres, pourcentages) : très apprécié des recruteurs.')
    } else if (n > 0) tips.push('Quantifiez vos résultats : « augmenté le trafic de 30 % », « 300 utilisateurs »...')
    if (actionVerbs >= 3) {
      s += 4
      strengths.push('Utilisation de verbes d\u2019action percutants.')
    } else if (n > 0) tips.push('Commencez vos puces par des verbes d\u2019action : Développé, Optimisé, Piloté...')
    for (const [weak, strong] of WEAK_PHRASES) {
      if (normDesc.includes(weak)) {
        tips.push(`Remplacez « ${weak.trim()} » par un verbe plus fort comme « ${strong} ».`)
        break
      }
    }
    sections.push({ key: 'experiences', label: 'Expériences', score: Math.min(s, 25), max: 25, tips })
  }

  const detected = findSkills(cv.competences.join(', '))
  {
    const tips: string[] = []
    const count = cv.competences.length
    let s = Math.min(12, Math.round(count * 1.2))
    const hasSoft = detected.some((d) => d.type === 'soft')
    const hasHard = detected.some((d) => d.type === 'hard') || count - detected.length > 0
    if (hasSoft && hasHard) s += 3
    else tips.push('Équilibrez compétences techniques (hard skills) et comportementales (soft skills).')
    if (count < 6) tips.push('Listez au moins 8 compétences pertinentes pour votre domaine.')
    if (count > 20) tips.push('Trop de compétences dilue le message : gardez les 15 plus pertinentes.')
    if (count >= 8) strengths.push(`${count} compétences listées : profil riche.`)
    sections.push({ key: 'competences', label: 'Compétences', score: Math.min(s, 15), max: 15, tips })
  }

  {
    const tips: string[] = []
    let s = 0
    if (cv.formations.length === 0) tips.push('Ajoutez votre formation (diplôme, établissement, années).')
    else {
      s += 7
      if (cv.formations.every((f) => f.debut || f.fin)) s += 3
      else tips.push('Indiquez les dates de vos formations.')
    }
    sections.push({ key: 'formation', label: 'Formation', score: s, max: 10, tips })
  }

  {
    const tips: string[] = []
    const s = Math.min(10, cv.langues.length * 4)
    if (cv.langues.length < 2) tips.push('Mentionnez au moins 2 langues avec leur niveau (ex. Anglais B2).')
    if (cv.langues.length >= 3) strengths.push('Profil multilingue : un vrai atout.')
    sections.push({ key: 'langues', label: 'Langues', score: s, max: 10, tips })
  }

  {
    const tips: string[] = []
    let s = 0
    if (cv.projets.length) s += 6
    else tips.push('Ajoutez 1 à 3 projets personnels ou académiques pour prouver vos compétences.')
    if (cv.certifications.length) s += 5
    else tips.push('Les certifications (Coursera, Google, Meta, Cisco...) renforcent la crédibilité.')
    if (cv.interets.length) s += 2
    else tips.push('Quelques centres d\u2019intérêt humanisent votre profil.')
    if (cv.photo) s += 2
    else tips.push('Une photo professionnelle est appréciée dans de nombreux pays francophones.')
    sections.push({ key: 'extras', label: 'Projets & bonus', score: s, max: 15, tips })
  }

  const score = Math.round(sections.reduce((acc, s) => acc + s.score, 0))
  const grade: Analysis['grade'] =
    score >= 90 ? 'Excellent' : score >= 75 ? 'Très bon' : score >= 60 ? 'Bon' : score >= 35 ? 'À améliorer' : 'Incomplet'

  const improvements = sections
    .filter((s) => s.score < s.max)
    .sort((a, b) => b.max - b.score - (a.max - a.score))
    .flatMap((s) => s.tips)
    .slice(0, 6)

  const words = [cv.resume, allDescriptions].join(' ').split(/\s+/).filter(Boolean).length

  return {
    score,
    grade,
    sections,
    strengths,
    improvements,
    stats: { words, actionVerbs, numbers, skills: cv.competences.length },
  }
}

export function generateSummary(cv: CVData) {
  const titre = cv.titre || 'Professionnel(le) motivé(e)'
  const years = cv.experiences.length
  const topSkills = cv.competences.slice(0, 4)
  const lastExp = cv.experiences[0]
  const lastForm = cv.formations[0]
  const parts: string[] = []
  parts.push(
    `${titre}${lastForm ? ` diplômé(e) en ${lastForm.diplome}${lastForm.etablissement ? ` (${lastForm.etablissement})` : ''}` : ''}.`,
  )
  if (topSkills.length) parts.push(`Je maîtrise ${listFr(topSkills)}, et je mets ces compétences au service de projets concrets.`)
  if (lastExp) {
    parts.push(
      `Mon expérience${years > 1 ? `, dont ${years} missions significatives,` : ''} en tant que ${lastExp.poste}${lastExp.entreprise ? ` chez ${lastExp.entreprise}` : ''} m\u2019a appris à livrer des résultats mesurables.`,
    )
  }
  parts.push('Rigoureux(se) et curieux(se), je souhaite rejoindre une équipe ambitieuse où je pourrai apporter une réelle valeur ajoutée.')
  return parts.join(' ')
}

export function improveBullets(text: string) {
  return text
    .split('\n')
    .map((line) => {
      let l = line.replace(/^[-•*\s]+/, '').trim()
      if (!l) return ''
      const n = normalize(l)
      for (const [weak, strong] of WEAK_PHRASES) {
        if (n.startsWith(weak)) {
          l = `${strong.split(' / ')[0]} ${l.slice(weak.length).trim()}`
          break
        }
      }
      l = l.charAt(0).toUpperCase() + l.slice(1)
      if (!/[.!]$/.test(l) && l.length > 0) l = l.replace(/[,;:]$/, '')
      return `- ${l}`
    })
    .filter(Boolean)
    .join('\n')
}

export function listFr(items: string[]) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`
}
