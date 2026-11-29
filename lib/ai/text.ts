import type { CVData } from '../types'

export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

const STOPWORDS = new Set(
  normalize(
    `le la les un une des du de d l et ou en au aux a à pour par sur dans avec sans sous ce cet cette ces son sa ses leur leurs nous vous ils elles il elle on qui que quoi dont où est sont être avoir été plus moins très tout tous toute toutes votre vos notre nos mon ma mes ton ta tes se ne pas comme ainsi afin entre chez lors aussi bien faire fait etc
     the and or of to in for with on at by from as is are be an this that will you your we our their have has can must should about into
     poste profil candidat candidate mission missions offre emploi job role team equipe entreprise societe company recherche recherchons cherchons rejoindre join h/f f/h cdi cdd stage experience ans annee annees years year work travail travailler capable capacite bonne bonnes bon bons connaissance connaissances maitrise niveau minimum idealement souhaite souhaitee requis required plus preferred nice`,
  ).split(/\s+/),
)

export const SKILLS: { name: string; aliases: string[]; type: 'hard' | 'soft' }[] = [
  ...[
    ['JavaScript', 'javascript', 'js', 'es6'],
    ['TypeScript', 'typescript', 'ts'],
    ['React', 'react', 'reactjs', 'react.js'],
    ['Next.js', 'next.js', 'nextjs', 'next'],
    ['Vue.js', 'vue', 'vuejs', 'vue.js'],
    ['Angular', 'angular'],
    ['Node.js', 'node', 'nodejs', 'node.js'],
    ['Express', 'express', 'expressjs'],
    ['NestJS', 'nestjs', 'nest'],
    ['Python', 'python'],
    ['Django', 'django'],
    ['Flask', 'flask'],
    ['Java', 'java'],
    ['Spring Boot', 'spring', 'spring boot'],
    ['PHP', 'php'],
    ['Laravel', 'laravel'],
    ['Symfony', 'symfony'],
    ['C#', 'c#', '.net', 'dotnet'],
    ['C++', 'c++'],
    ['Go', 'golang'],
    ['Kotlin', 'kotlin'],
    ['Swift', 'swift'],
    ['Flutter', 'flutter', 'dart'],
    ['React Native', 'react native'],
    ['HTML', 'html', 'html5'],
    ['CSS', 'css', 'css3'],
    ['Tailwind CSS', 'tailwind', 'tailwindcss'],
    ['SQL', 'sql'],
    ['PostgreSQL', 'postgresql', 'postgres'],
    ['MySQL', 'mysql'],
    ['MongoDB', 'mongodb', 'mongo'],
    ['Firebase', 'firebase'],
    ['Redis', 'redis'],
    ['GraphQL', 'graphql'],
    ['REST API', 'rest', 'api', 'apis', 'restful'],
    ['Docker', 'docker'],
    ['Kubernetes', 'kubernetes', 'k8s'],
    ['AWS', 'aws', 'amazon web services'],
    ['Azure', 'azure'],
    ['GCP', 'gcp', 'google cloud'],
    ['CI/CD', 'ci/cd', 'cicd', 'github actions', 'gitlab ci', 'jenkins'],
    ['Git', 'git', 'github', 'gitlab'],
    ['Linux', 'linux'],
    ['Agile / Scrum', 'agile', 'scrum', 'kanban'],
    ['Jira', 'jira'],
    ['Tests unitaires', 'jest', 'tests', 'testing', 'unit test', 'cypress', 'playwright'],
    ['Machine Learning', 'machine learning', 'ml', 'deep learning'],
    ['Intelligence Artificielle', 'ia', 'ai', 'intelligence artificielle', 'llm', 'genai'],
    ['Data Analysis', 'data', 'analyse de donnees', 'pandas', 'power bi', 'tableau'],
    ['Excel', 'excel'],
    ['Figma', 'figma'],
    ['UX/UI Design', 'ux', 'ui', 'design'],
    ['SEO', 'seo', 'referencement'],
    ['Marketing digital', 'marketing', 'social media', 'reseaux sociaux'],
    ['Cybersécurité', 'securite', 'cybersecurite', 'security'],
    ['Réseaux', 'reseau', 'reseaux', 'network', 'cisco'],
    ['WordPress', 'wordpress'],
  ].map(([name, ...aliases]) => ({ name, aliases, type: 'hard' as const })),
  ...[
    ['Communication', 'communication', 'communiquer'],
    ['Travail en équipe', 'equipe', 'teamwork', 'collaboration', 'collaboratif'],
    ['Autonomie', 'autonomie', 'autonome', 'autonomous'],
    ['Leadership', 'leadership', 'leader', 'manager', 'management'],
    ['Résolution de problèmes', 'resolution de problemes', 'problem solving', 'analytique'],
    ['Rigueur', 'rigueur', 'rigoureux', 'rigoureuse'],
    ['Adaptabilité', 'adaptabilite', 'adaptable', 'flexibilite'],
    ['Créativité', 'creativite', 'creatif', 'creative'],
    ['Gestion du temps', 'gestion du temps', 'organisation', 'organise'],
    ['Anglais', 'anglais', 'english'],
    ['Français', 'francais', 'french'],
  ].map(([name, ...aliases]) => ({ name, aliases, type: 'soft' as const })),
]

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\/#]/g, '\\$&')
}

export function findSkills(text: string) {
  const t = ` ${normalize(text)} `
  return SKILLS.filter((s) =>
    s.aliases.some((alias) => new RegExp(`(^|[^a-z0-9+#])${escapeRegex(normalize(alias))}([^a-z0-9+#]|$)`).test(t)),
  )
}

export function keywords(text: string, limit = 15) {
  const freq = new Map<string, number>()
  normalize(text)
    .split(/[^a-z0-9+#.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ''))
    .filter((w) => w.length > 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w))
    .forEach((w) => freq.set(w, (freq.get(w) || 0) + 1))
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w)
}

export function cvToText(cv: CVData) {
  return [
    cv.titre,
    cv.resume,
    cv.competences.join(' '),
    ...cv.experiences.map((e) => `${e.poste} ${e.entreprise} ${e.description}`),
    ...cv.formations.map((f) => `${f.diplome} ${f.etablissement} ${f.description}`),
    ...cv.projets.map((p) => `${p.nom} ${p.description}`),
    cv.certifications.join(' '),
    cv.langues.map((l) => l.nom).join(' '),
  ].join(' \n ')
}

export const ACTION_VERBS = [
  'developpe',
  'cree',
  'concu',
  'gere',
  'dirige',
  'optimise',
  'reduit',
  'augmente',
  'mis en place',
  'lance',
  'ameliore',
  'pilote',
  'collabore',
  'automatise',
  'realise',
  'organise',
  'coordonne',
  'analyse',
  'forme',
  'negocie',
  'livre',
  'deploye',
  'implemente',
  'integre',
  'supervise',
  'redige',
  'conduit',
  'construit',
  'developed',
  'built',
  'led',
  'designed',
  'created',
  'improved',
  'increased',
  'reduced',
]

export const WEAK_PHRASES: [string, string][] = [
  ['responsable de', 'Géré / Piloté'],
  ['charge de', 'Assuré / Conduit'],
  ['aide a', 'Contribué à'],
  ['participe a', 'Contribué activement à'],
  ['travaille sur', 'Développé / Réalisé'],
  ['fait ', 'Réalisé'],
]

export function formatPeriod(debut: string, fin: string) {
  const fmt = (v: string) => {
    if (!v) return ''
    const [y, m] = v.split('-')
    if (!m) return y
    const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
    return `${months[Number(m) - 1] ?? ''} ${y}`.trim()
  }
  if (!debut && !fin) return ''
  return `${fmt(debut)} – ${fin ? fmt(fin) : 'Présent'}`
}
