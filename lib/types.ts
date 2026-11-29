export type Experience = {
  id: string
  poste: string
  entreprise: string
  lieu: string
  debut: string
  fin: string
  description: string
}

export type Formation = {
  id: string
  diplome: string
  etablissement: string
  debut: string
  fin: string
  description: string
}

export type Langue = {
  id: string
  nom: string
  niveau: string
}

export type Projet = {
  id: string
  nom: string
  description: string
  lien: string
}

export type CVData = {
  prenom: string
  nom: string
  titre: string
  email: string
  telephone: string
  ville: string
  linkedin: string
  site: string
  resume: string
  photo: string
  competences: string[]
  experiences: Experience[]
  formations: Formation[]
  langues: Langue[]
  projets: Projet[]
  certifications: string[]
  interets: string[]
}

export type ApplicationStatus = 'a_postuler' | 'postule' | 'entretien' | 'offre' | 'refuse'

export type Application = {
  id: string
  entreprise: string
  poste: string
  lien: string
  lieu: string
  statut: ApplicationStatus
  date: string
  notes: string
  match?: number
}

export type Letter = {
  id: string
  entreprise: string
  poste: string
  contenu: string
  date: string
}

export type CVTemplate = 'moderne' | 'classique' | 'minimal' | 'creatif'

export type UserSettings = {
  template: CVTemplate
  accent: string
}

export type ProfileData = {
  cv: CVData
  applications: Application[]
  letters: Letter[]
  settings: UserSettings
}

export type PublicUser = ProfileData & {
  id: string
  email: string
  name: string
  createdAt: string
}

export type User = PublicUser
