'use client'

import { useState } from 'react'
import { Download, KeyRound, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/shell'
import { Field, SectionCard } from '@/components/dashboard/fields'
import { Button, buttonVariants } from '@/components/ui/button'
import { changePassword, deleteAccount, exportUserData, importUserData, useAuth } from '@/lib/store'
import { useLanguage } from '@/lib/i18n'

export default function ParametresPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  if (!user) return null

  return (
    <>
      <PageHeader title="Paramètres" description="Gérez votre compte et vos données." />
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Mot de passe">
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault()
              try {
                await changePassword(cur, next)
                setCur('')
                setNext('')
                toast.success(t('Mot de passe modifié'))
              } catch (err) {
                toast.error(t((err as Error).message))
              }
            }}
          >
            <Field id="cur" label="Mot de passe actuel" type="password" value={cur} onChange={setCur} />
            <Field id="new" label="Nouveau mot de passe" type="password" value={next} onChange={setNext} hint="8 caractères minimum." />
            <Button type="submit" disabled={!cur || next.length < 8}>
              <KeyRound data-icon="inline-start" />
              {t('Modifier')}
            </Button>
          </form>
        </SectionCard>

        <SectionCard title="Mes données" description="Sauvegardez votre profil complet ou transférez-le vers un autre appareil.">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                const blob = new Blob([JSON.stringify(exportUserData(user), null, 2)], { type: 'application/json' })
                const a = document.createElement('a')
                a.href = URL.createObjectURL(blob)
                a.download = 'smartcv-sauvegarde.json'
                a.click()
              }}
            >
              <Download data-icon="inline-start" />
              {t('Exporter (JSON)')}
            </Button>
            <label className={buttonVariants({ variant: 'outline', className: 'cursor-pointer' })}>
              <Upload data-icon="inline-start" />
              {t('Importer')}
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  try {
                    await importUserData(JSON.parse(await f.text()))
                    toast.success(t('Données importées'))
                  } catch {
                    toast.error(t('Fichier invalide'))
                  }
                }}
              />
            </label>
          </div>
        </SectionCard>

        <SectionCard title="Zone de danger">
          <Button
            variant="destructive"
            onClick={async () => {
              if (!confirm(t('Supprimer définitivement votre compte et toutes vos données ?'))) return
              try {
                await deleteAccount()
                window.location.assign('/')
              } catch (err) {
                toast.error(err instanceof Error ? t(err.message) : t('Suppression impossible.'))
              }
            }}
          >
            <Trash2 data-icon="inline-start" />
            {t('Supprimer mon compte')}
          </Button>
        </SectionCard>
      </div>
    </>
  )
}
