'use client'

import { Check, Download, Printer } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/shell'
import { CVDocument } from '@/components/cv/cv-document'
import { Button } from '@/components/ui/button'
import { updateSettings, useAuth } from '@/lib/store'
import type { CVTemplate } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'

const TEMPLATES: { id: CVTemplate; label: string; text: string }[] = [
  { id: 'moderne', label: 'Moderne', text: 'Colonne colorée' },
  { id: 'creatif', label: 'Créatif', text: 'En-tête marqué' },
  { id: 'classique', label: 'Classique', text: 'Sobre & centré' },
  { id: 'minimal', label: 'Minimal', text: 'Épuré, aéré' },
]

const COLORS = ['#3730a3', '#0f766e', '#b91c1c', '#1e293b', '#7c3aed', '#c2410c', '#0369a1']

export default function CVPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  if (!user) return null
  const { template, accent } = user.settings

  function download() {
    const prev = document.title
    document.title = `CV-${user!.cv.prenom}-${user!.cv.nom}`.replace(/\s+/g, '-')
    window.print()
    document.title = prev
  }

  return (
    <>
      <PageHeader
        title="Générer mon CV"
        description="Choisissez un modèle et une couleur. Le PDF est généré par votre navigateur : choisissez « Enregistrer au format PDF »."
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => window.print()}>
              <Printer data-icon="inline-start" />
              {t('Imprimer')}
            </Button>
            <Button size="lg" onClick={download}>
              <Download data-icon="inline-start" />
              {t('Télécharger en PDF')}
            </Button>
          </>
        }
      />

      <div className="grid gap-8 xl:grid-cols-[260px_1fr]">
        <aside className="space-y-6 print:hidden">
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">{t('Modèle')}</legend>
            <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
              {TEMPLATES.map((templateOption) => (
                <button
                  key={templateOption.id}
                  onClick={() => updateSettings({ template: templateOption.id })}
                  aria-pressed={template === templateOption.id}
                  className={cn(
                    'flex items-center justify-between rounded-xl border bg-card p-3 text-left transition-colors',
                    template === templateOption.id ? 'border-primary ring-2 ring-primary/20' : 'hover:border-primary/40',
                  )}
                >
                  <span>
                    <span className="block text-sm font-medium">{t(templateOption.label)}</span>
                    <span className="block text-xs text-muted-foreground">{t(templateOption.text)}</span>
                  </span>
                  {template === templateOption.id && <Check className="size-4 text-primary" aria-hidden />}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">{t('Couleur d’accent')}</legend>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => updateSettings({ accent: c })}
                  aria-label={`${t('Couleur')} ${c}`}
                  aria-pressed={accent === c}
                  className={cn('size-9 rounded-full ring-offset-2 ring-offset-background transition', accent === c && 'ring-2 ring-foreground')}
                  style={{ background: c }}
                />
              ))}
              <label className="relative flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]">
                <span className="sr-only">{t('Couleur personnalisée')}</span>
                <input type="color" value={accent} onChange={(e) => updateSettings({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            </div>
          </fieldset>
        </aside>

        <div className="overflow-x-auto rounded-2xl bg-muted/60 p-4 sm:p-8 print:overflow-visible print:bg-transparent print:p-0">
          <div id="cv-print" className="min-w-[620px] print:min-w-0">
            <CVDocument cv={user.cv} template={template} accent={accent} />
          </div>
        </div>
      </div>
    </>
  )
}
