'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { useAuth } from '@/lib/store'
import { localChatReply } from '@/lib/ai/chat'
import { sendChat, type ChatTurn } from '@/lib/ai/client'
import { LogoMark } from '@/components/brand/logo'
import { cn } from '@/lib/utils'
import { RichText } from './rich-text'
import { useLanguage } from '@/lib/i18n'

const SUGGESTIONS = ['Quel est mon score ?', 'Que peux-tu faire ?', 'Conseils pour mon résumé', 'Préparer un entretien']

export function ChatWidget() {
  const pathname = usePathname()
  const { user } = useAuth()
  const { t, locale } = useLanguage()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [offline, setOffline] = useState(false)
  const welcomeMessage = t('Bonjour ! Je suis **Smarty**, votre assistant SmartCV AI. Posez-moi une question sur l’application ou demandez-moi des conseils pour votre CV.')
  const [messages, setMessages] = useState<ChatTurn[]>([
    { role: 'assistant', content: welcomeMessage },
  ])
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    setMessages((current) => current.length === 1 && current[0]?.role === 'assistant'
      ? [{ role: 'assistant', content: welcomeMessage }]
      : current)
  }, [locale, welcomeMessage])

  async function send(text: string) {
    const content = text.trim()
    if (!content || loading) return
    const next: ChatTurn[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const reply = await sendChat(next.slice(-20), locale)
      setOffline(false)
      setMessages((current) => [...current, { role: 'assistant', content: reply }])
    } catch {
      setOffline(true)
      const reply = locale === 'en'
        ? 'The AI assistant is unavailable right now. You can still update your résumé and track applications; please try again shortly.'
        : localChatReply(content, user?.cv ?? null)
      setMessages((current) => [...current, { role: 'assistant', content: reply }])
    } finally {
      setLoading(false)
    }
  }

  if (pathname === '/connexion' || pathname === '/inscription') return null

  return (
    <div className="print:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t(open ? 'Fermer l’assistant' : 'Ouvrir l’assistant SmartCV')}
        aria-expanded={open}
        className="fixed right-5 bottom-5 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open && <span className="absolute top-0 right-0 size-3.5 rounded-full border-2 border-background bg-accent" />}
      </button>

      {open && (
        <section
          aria-label={t('Assistant SmartCV AI')}
          className="fixed right-5 bottom-24 z-50 flex h-[min(560px,calc(100dvh-8rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
        >
          <header className="flex items-center gap-3 bg-sidebar px-4 py-3 text-sidebar-foreground">
            <LogoMark />
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold">Smarty</p>
              <p className="flex items-center gap-1 text-xs text-sidebar-foreground/70">
                <Sparkles className="size-3 text-accent" />
                {t(offline ? 'Mode local · service IA indisponible' : 'Gemini · clé protégée côté serveur')}
              </p>
            </div>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                    m.role === 'user' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted text-foreground',
                  )}
                >
                  <RichText text={m.content} />
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-1 rounded-2xl bg-muted px-4 py-3 w-fit" aria-label={t('Smarty écrit')}>
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-2 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </div>
            )}
          </div>

          {messages.length < 3 && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground hover:border-primary hover:text-primary"
                >
                  {t(s)}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-center gap-2 border-t p-3"
          >
            <label htmlFor="chat-input" className="sr-only">
              {t('Votre message')}
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) {
                  e.preventDefault()
                  e.stopPropagation()
                }
              }}
              placeholder={t('Posez votre question...')}
              className="h-10 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label={t('Envoyer')}
              className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  )
}
