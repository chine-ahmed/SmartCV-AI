'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Camera, FileText, LoaderCircle, Plus, Save, Sparkles, Trash2, Wand2 } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/shell'
import { Field, SectionCard, TagInput } from '@/components/dashboard/fields'
import { Button, buttonVariants } from '@/components/ui/button'
import { generateSummaryAI, improveBulletsAI } from '@/lib/ai/client'
import { uid } from '@/lib/base-path'
import { saveCV, useAuth } from '@/lib/store'
import { useLanguage } from '@/lib/i18n'
import type { CVData, Experience, Formation, Langue, Projet, PublicUser } from '@/lib/types'

type ListKey = 'experiences' | 'formations' | 'langues' | 'projets'
type ItemOf<K extends ListKey> = CVData[K][number]
type DraftUpdate = (updater: (current: CVData) => CVData) => void

function useList<K extends ListKey>(key: K, updateDraft: DraftUpdate) {
  return {
    add(item: ItemOf<K>) {
      updateDraft((cv) => ({ ...cv, [key]: [...(cv[key] as ItemOf<K>[]), item] }))
    },
    update(id: string, patch: Partial<ItemOf<K>>) {
      updateDraft((cv) => ({ ...cv, [key]: (cv[key] as ItemOf<K>[]).map((x) => (x.id === id ? { ...x, ...patch } : x)) }))
    },
    remove(id: string) {
      updateDraft((cv) => ({ ...cv, [key]: (cv[key] as ItemOf<K>[]).filter((x) => x.id !== id) }))
    },
  }
}

async function resizeImage(file: File) {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = url
  await img.decode()
  const size = 320
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const s = Math.min(img.width, img.height)
  ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size)
  URL.revokeObjectURL(url)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export default function ProfilPage() {
  const { user } = useAuth()
  if (!user) return null
  return <ProfileEditor key={user.id} user={user} />
}

function ProfileEditor({ user }: { user: PublicUser }) {
  const { t, locale } = useLanguage()
  const [aiLoading, setAiLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [cv, setCV] = useState(user.cv)
  const [editVersion, setEditVersion] = useState(0)
  const [savedVersion, setSavedVersion] = useState(0)
  const updateDraft: DraftUpdate = (updater) => {
    setCV(updater)
    setEditVersion((version) => version + 1)
  }
  const hasChanges = editVersion !== savedVersion
  const exp = useList('experiences', updateDraft)
  const form = useList('formations', updateDraft)
  const lang = useList('langues', updateDraft)
  const proj = useList('projets', updateDraft)
  const set = (k: keyof CVData) => (v: string) => updateDraft((current) => ({ ...current, [k]: v }))

  async function saveChanges() {
    if (!hasChanges || isSaving) return
    const versionToSave = editVersion
    setIsSaving(true)
    try {
      await saveCV(cv, user)
      setSavedVersion(versionToSave)
      toast.success(t('Modifications enregistrées'))
    } catch {
      toast.error(t('Impossible d’enregistrer le profil. Réessayez.'))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Mon profil & CV"
        description="Vos modifications restent ici pendant la saisie. Enregistrez-les pour les synchroniser avec votre compte."
        actions={
          <>
            <Button size="lg" onClick={saveChanges} disabled={!hasChanges || isSaving} aria-busy={isSaving}>
              {isSaving ? <LoaderCircle data-icon="inline-start" className="animate-spin" /> : <Save data-icon="inline-start" />}
              {t(isSaving ? 'Enregistrement...' : 'Enregistrer les modifications')}
            </Button>
            <Link href="/dashboard/cv/" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
              <FileText data-icon="inline-start" />
              Voir mon CV
            </Link>
          </>
        }
      />

      <div className="space-y-6">
        <SectionCard title="Informations personnelles">
          <div className="mb-6 flex items-center gap-4">
            {cv.photo ? (
              <img src={cv.photo} alt={t('Photo de profil')} className="size-20 rounded-full object-cover" />
            ) : (
              <span className="flex size-20 items-center justify-center rounded-full bg-secondary text-primary">
                <Camera className="size-6" aria-hidden />
              </span>
            )}
            <div className="flex flex-wrap gap-2">
              <label className={buttonVariants({ variant: 'outline', className: 'cursor-pointer' })}>
                <Camera data-icon="inline-start" />
                {t(cv.photo ? 'Changer la photo' : 'Ajouter une photo')}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (!f) return
                    try {
                      const photo = await resizeImage(f)
                      updateDraft((current) => ({ ...current, photo }))
                    } catch {
                      toast.error(t('Image illisible'))
                    }
                  }}
                />
              </label>
              {cv.photo && (
                <Button variant="ghost" onClick={() => updateDraft((current) => ({ ...current, photo: '' }))}>
                  {t('Retirer')}
                </Button>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="prenom" label="Prénom" value={cv.prenom} onChange={set('prenom')} />
            <Field id="nom" label="Nom" value={cv.nom} onChange={set('nom')} />
            <Field id="titre" label="Titre professionnel" value={cv.titre} onChange={set('titre')} placeholder="Ex. Développeur Web Junior" className="sm:col-span-2" />
            <Field id="email" label="E-mail" type="email" value={cv.email} onChange={set('email')} />
            <Field id="telephone" label="Téléphone" type="tel" value={cv.telephone} onChange={set('telephone')} />
            <Field id="ville" label="Ville" value={cv.ville} onChange={set('ville')} />
            <Field id="linkedin" label="LinkedIn" value={cv.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/..." />
            <Field id="site" label="Site / Portfolio / GitHub" value={cv.site} onChange={set('site')} className="sm:col-span-2" />
          </div>
        </SectionCard>

        <SectionCard
          title="Résumé professionnel"
          description="3 à 4 phrases qui donnent envie de lire la suite."
          actions={
            <Button
              variant="outline"
              disabled={aiLoading}
              onClick={async () => {
                setAiLoading(true)
                try {
                  const resume = await generateSummaryAI(cv)
                  updateDraft((current) => ({ ...current, resume }))
                  toast.success(t('Résumé généré avec Gemini'))
                } catch (err) {
                  toast.error(err instanceof Error ? t(err.message) : t('Génération impossible.'))
                } finally {
                  setAiLoading(false)
                }
              }}
            >
              <Sparkles data-icon="inline-start" />
                  {t(aiLoading ? 'Génération...' : 'Générer avec l’IA')}
            </Button>
          }
        >
          <Field id="resume" label="Résumé" value={cv.resume} onChange={set('resume')} multiline rows={5} hint={`${cv.resume.trim().split(/\s+/).filter(Boolean).length} ${locale === 'en' ? 'words — ideal: 40–90.' : 'mots — idéal : 40 à 90.'}`} />
        </SectionCard>

        <SectionCard title="Compétences">
          <div className="space-y-5">
            <TagInput id="competences" label="Compétences techniques et transversales" values={cv.competences} onChange={(v) => updateDraft((current) => ({ ...current, competences: v }))} placeholder="React, SQL, Travail en équipe..." />
            <TagInput id="certifications" label="Certifications" values={cv.certifications} onChange={(v) => updateDraft((current) => ({ ...current, certifications: v }))} placeholder="Ex. Cisco CCNA" />
            <TagInput id="interets" label="Centres d'intérêt" values={cv.interets} onChange={(v) => updateDraft((current) => ({ ...current, interets: v }))} placeholder="Ex. Robotique, Bénévolat" />
          </div>
        </SectionCard>

        <SectionCard
          title="Expériences professionnelles"
          description="Stages, emplois, missions freelance."
          actions={
            <Button variant="outline" onClick={() => exp.add({ id: uid(), poste: '', entreprise: '', lieu: '', debut: '', fin: '', description: '' } satisfies Experience)}>
              <Plus data-icon="inline-start" />
              {t('Ajouter')}
            </Button>
          }
        >
          <ListEmpty show={cv.experiences.length === 0} text="Aucune expérience pour l'instant." />
          <div className="space-y-4">
            {cv.experiences.map((e) => (
              <ItemBox key={e.id} onRemove={() => exp.remove(e.id)} label={e.poste || 'Nouvelle expérience'}>
                <Field id={`p-${e.id}`} label="Poste" value={e.poste} onChange={(v) => exp.update(e.id, { poste: v })} />
                <Field id={`e-${e.id}`} label="Entreprise" value={e.entreprise} onChange={(v) => exp.update(e.id, { entreprise: v })} />
                <Field id={`l-${e.id}`} label="Lieu" value={e.lieu} onChange={(v) => exp.update(e.id, { lieu: v })} />
                <div className="grid grid-cols-2 gap-3">
                  <Field id={`d-${e.id}`} label="Début" type="month" value={e.debut} onChange={(v) => exp.update(e.id, { debut: v })} />
                  <Field id={`f-${e.id}`} label="Fin" type="month" value={e.fin} onChange={(v) => exp.update(e.id, { fin: v })} hint="Vide = en cours" />
                </div>
                <div className="sm:col-span-2">
                  <Field
                    id={`desc-${e.id}`}
                    label="Missions et réalisations (une par ligne)"
                    value={e.description}
                    onChange={(v) => exp.update(e.id, { description: v })}
                    multiline
                    rows={4}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-primary"
                    disabled={!e.description.trim() || aiLoading}
                    onClick={async () => {
                      setAiLoading(true)
                      try {
                        exp.update(e.id, { description: await improveBulletsAI(e.description) })
                        toast.success(t('Formulation améliorée avec Gemini'))
                      } catch (err) {
                        toast.error(err instanceof Error ? t(err.message) : t('Amélioration impossible.'))
                      } finally {
                        setAiLoading(false)
                      }
                    }}
                  >
                    <Wand2 data-icon="inline-start" />
                    {t('Améliorer avec l’IA')}
                  </Button>
                </div>
              </ItemBox>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Formation"
          actions={
            <Button variant="outline" onClick={() => form.add({ id: uid(), diplome: '', etablissement: '', debut: '', fin: '', description: '' } satisfies Formation)}>
              <Plus data-icon="inline-start" />
              {t('Ajouter')}
            </Button>
          }
        >
          <ListEmpty show={cv.formations.length === 0} text="Aucune formation pour l'instant." />
          <div className="space-y-4">
            {cv.formations.map((f) => (
              <ItemBox key={f.id} onRemove={() => form.remove(f.id)} label={f.diplome || 'Nouvelle formation'}>
                <Field id={`dip-${f.id}`} label="Diplôme" value={f.diplome} onChange={(v) => form.update(f.id, { diplome: v })} />
                <Field id={`eta-${f.id}`} label="Établissement" value={f.etablissement} onChange={(v) => form.update(f.id, { etablissement: v })} />
                <Field id={`fd-${f.id}`} label="Début" type="month" value={f.debut} onChange={(v) => form.update(f.id, { debut: v })} />
                <Field id={`ff-${f.id}`} label="Fin" type="month" value={f.fin} onChange={(v) => form.update(f.id, { fin: v })} />
                <Field id={`fdesc-${f.id}`} label="Détails (mention, spécialité...)" value={f.description} onChange={(v) => form.update(f.id, { description: v })} className="sm:col-span-2" />
              </ItemBox>
            ))}
          </div>
        </SectionCard>

        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Langues"
            actions={
              <Button variant="outline" size="sm" onClick={() => lang.add({ id: uid(), nom: '', niveau: 'Intermédiaire' } satisfies Langue)}>
                <Plus data-icon="inline-start" />
                {t('Ajouter')}
              </Button>
            }
          >
            <ListEmpty show={cv.langues.length === 0} text="Ajoutez les langues que vous parlez." />
            <ul className="space-y-3">
              {cv.langues.map((l) => (
                <li key={l.id} className="flex items-end gap-2">
                  <Field id={`ln-${l.id}`} label="Langue" value={l.nom} onChange={(v) => lang.update(l.id, { nom: v })} className="flex-1" />
                  <div className="flex-1 space-y-1.5">
                    <label htmlFor={`lv-${l.id}`} className="text-sm font-medium">
                      {t('Niveau')}
                    </label>
                    <select
                      id={`lv-${l.id}`}
                      value={l.niveau}
                      onChange={(e) => lang.update(l.id, { niveau: e.target.value })}
                      className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                    >
                      {['Langue maternelle', 'Courant', 'Avancé', 'Intermédiaire', 'Notions'].map((n) => (
                        <option key={n} value={n}>{t(n)}</option>
                      ))}
                    </select>
                  </div>
                  <Button variant="ghost" size="icon" className="size-10" onClick={() => lang.remove(l.id)} aria-label={t('Supprimer la langue')}>
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard
            title="Projets"
            actions={
              <Button variant="outline" size="sm" onClick={() => proj.add({ id: uid(), nom: '', description: '', lien: '' } satisfies Projet)}>
                <Plus data-icon="inline-start" />
                {t('Ajouter')}
              </Button>
            }
          >
            <ListEmpty show={cv.projets.length === 0} text="Projets académiques ou personnels." />
            <div className="space-y-4">
              {cv.projets.map((p) => (
                <div key={p.id} className="space-y-3 rounded-xl border p-4">
                  <div className="flex items-end gap-2">
                    <Field id={`pn-${p.id}`} label="Nom du projet" value={p.nom} onChange={(v) => proj.update(p.id, { nom: v })} className="flex-1" />
                    <Button variant="ghost" size="icon" className="size-10" onClick={() => proj.remove(p.id)} aria-label={t('Supprimer le projet')}>
                      <Trash2 />
                    </Button>
                  </div>
                  <Field id={`pd-${p.id}`} label="Description" value={p.description} onChange={(v) => proj.update(p.id, { description: v })} multiline rows={2} />
                  <Field id={`pl-${p.id}`} label="Lien" value={p.lien} onChange={(v) => proj.update(p.id, { lien: v })} placeholder="github.com/..." />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  )
}

function ListEmpty({ show, text }: { show: boolean; text: string }) {
  const { t } = useLanguage()
  if (!show) return null
  return <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{t(text)}</p>
}

function ItemBox({ label, onRemove, children }: { label: string; onRemove: () => void; children: React.ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="rounded-xl border p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="truncate font-medium">{label}</p>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={onRemove}>
          <Trash2 data-icon="inline-start" />
          {t('Supprimer')}
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  )
}
