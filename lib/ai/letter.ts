import type { CVData } from '../types'
import { listFr } from './analyze'
import { findSkills, keywords } from './text'

export type LetterTone = 'formel' | 'enthousiaste' | 'concis'

export type LetterInput = {
  entreprise: string
  poste: string
  destinataire: string
  offre: string
  ton: LetterTone
}

export function generateLetter(cv: CVData, input: LetterInput) {
  const name = `${cv.prenom} ${cv.nom}`.trim() || 'Votre nom'
  const entreprise = input.entreprise.trim() || 'votre entreprise'
  const poste = input.poste.trim() || cv.titre || 'le poste proposé'
  const offerSkills = findSkills(input.offre).map((s) => s.name)
  const cvSkillNames = new Set(findSkills(cv.competences.join(', ')).map((s) => s.name))
  const shared = offerSkills.filter((s) => cvSkillNames.has(s))
  const skills = (shared.length ? shared : cv.competences).slice(0, 4)
  const themes = keywords(input.offre, 6).slice(0, 2)
  const exp = cv.experiences[0]
  const form = cv.formations[0]
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  const greeting = input.destinataire.trim() ? `${input.destinataire.trim()},` : 'Madame, Monsieur,'

  const header = [
    name,
    [cv.ville, cv.telephone, cv.email].filter(Boolean).join(' · '),
    '',
    `${cv.ville ? `${cv.ville.split(',')[0]}, le` : 'Le'} ${today}`,
    '',
    `Objet : Candidature au poste de ${poste}`,
    '',
    greeting,
    '',
  ].join('\n')

  const firstExpLine = exp
    ? `En tant que ${exp.poste}${exp.entreprise ? ` chez ${exp.entreprise}` : ''}, ${firstAchievement(exp.description)}`
    : 'Au cours de mes projets académiques et personnels, j\u2019ai appris à transformer un besoin en une solution concrète et fiable.'

  const bodies: Record<LetterTone, string[]> = {
    formel: [
      `C\u2019est avec un vif intérêt que je vous adresse ma candidature pour le poste de ${poste} au sein de ${entreprise}. ${form ? `Titulaire d\u2019une formation en ${form.diplome}${form.etablissement ? ` à ${form.etablissement}` : ''}, ` : ''}je suis convaincu(e) que mon profil correspond à vos attentes.`,
      `${firstExpLine} Cette expérience m\u2019a permis de développer une solide maîtrise de ${listFr(skills)}, compétences directement mobilisables pour ${entreprise}.`,
      `Rigoureux(se), autonome et doté(e) d\u2019un bon esprit d\u2019équipe, je souhaite contribuer à vos projets${themes.length ? `, en particulier autour de ${listFr(themes)}` : ''}, et poursuivre ma progression dans un environnement exigeant.`,
      'Je me tiens à votre disposition pour un entretien afin de vous exposer plus en détail mes motivations. Je vous prie d\u2019agréer, Madame, Monsieur, l\u2019expression de mes salutations distinguées.',
    ],
    enthousiaste: [
      `Quand j\u2019ai découvert votre offre de ${poste}, j\u2019ai tout de suite su que je voulais rejoindre l\u2019aventure ${entreprise} ! Votre approche${themes.length ? ` autour de ${listFr(themes)}` : ''} correspond exactement à ce qui me motive au quotidien.`,
      `${firstExpLine} J\u2019y ai renforcé mes compétences en ${listFr(skills)}, et surtout le goût de livrer des produits qui ont un réel impact.`,
      `Curieux(se), énergique et toujours prêt(e) à apprendre, j\u2019ai hâte de mettre cette motivation au service de votre équipe et de grandir avec elle.`,
      'Je serais ravi(e) d\u2019échanger avec vous lors d\u2019un entretien. Merci pour votre attention, et à très bientôt je l\u2019espère !\n\nBien cordialement,',
    ],
    concis: [
      `Je souhaite vous proposer ma candidature au poste de ${poste} chez ${entreprise}.`,
      `${firstExpLine} Compétences clés : ${listFr(skills)}.`,
      'Disponible rapidement, je serais heureux(se) d\u2019en discuter lors d\u2019un entretien.\n\nCordialement,',
    ],
  }

  return `${header}${bodies[input.ton].join('\n\n')}\n\n${name}`
}

function firstAchievement(description: string) {
  const line = description
    .split('\n')
    .map((l) => l.replace(/^[-•*\s]+/, '').trim())
    .find(Boolean)
  if (!line) return 'j\u2019ai mené à bien des missions variées avec rigueur.'
  return `j\u2019ai notamment ${line.charAt(0).toLowerCase()}${line.slice(1).replace(/\.$/, '')}.`
}
