import type { CVData, UserSettings } from './types'

export const emptyCV = (): CVData => ({
  prenom: '',
  nom: '',
  titre: '',
  email: '',
  telephone: '',
  ville: '',
  linkedin: '',
  site: '',
  resume: '',
  photo: '',
  competences: [],
  experiences: [],
  formations: [],
  langues: [],
  projets: [],
  certifications: [],
  interets: [],
})

export const defaultSettings = (): UserSettings => ({
  template: 'moderne',
  accent: '#3230b8',
})

