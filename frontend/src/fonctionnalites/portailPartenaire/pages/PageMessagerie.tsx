import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Check, MessagesSquare, Send } from 'lucide-react'
import type { Conversation } from '@/domaine'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { Squelette } from '@/composants/ui/Squelette'
import { cn } from '@/lib/utils'
import {
  envoyerMessage,
  marquerConversationLue,
  obtenirConversations,
} from '../api/messagerie.api'
import { obtenirPartenaire } from '../api/partenaire.api'

function formaterHorodatage(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function compterNonLus(conversation: Conversation): number {
  return conversation.messages.filter(
    (message) => message.expediteur === 'administration' && !message.lu,
  ).length
}

/** Messagerie partenaire avec l’administration EMIT. */
export default function PageMessagerie() {
  const { utilisateur } = useAuth()
  const [conversations, setConversations] = useState<Conversation[] | null>(null)
  const [selectionId, setSelectionId] = useState<string | null>(null)
  const [contenu, setContenu] = useState('')
  const [chargementEnvoi, setChargementEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const champMessageRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const champ = champMessageRef.current
    if (!champ) return
    champ.style.height = 'auto'
    champ.style.height = `${Math.min(champ.scrollHeight, 144)}px`
    champ.style.overflowY = champ.scrollHeight > 144 ? 'auto' : 'hidden'
  }, [contenu])

  useEffect(() => {
    let actif = true
    if (!utilisateur) return
    obtenirPartenaire()
      .then((partenaire) =>
        obtenirConversations(partenaire.id, utilisateur.id),
      )
      .then(async (liste) => {
        if (!actif) return
        const premiere = liste[0]
        if (premiere && compterNonLus(premiere) > 0) {
          try {
            const lue = await marquerConversationLue(
              premiere.partenaireId,
              premiere.id,
              utilisateur.id,
            )
            if (!actif) return
            setConversations(
              liste.map((conv) =>
                conv.id === lue.id ? { ...conv, messages: lue.messages } : conv,
              ),
            )
          } catch (cause: unknown) {
            if (!actif) return
            setConversations(liste)
            setErreur(
              cause instanceof Error
                ? cause.message
                : 'Impossible de marquer les nouveaux messages comme lus.',
            )
          }
        } else {
          setConversations(liste)
        }
        setSelectionId(premiere?.id ?? null)
      })
      .catch((cause: unknown) => {
        if (actif) {
          setErreur(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger vos conversations. Réessayez plus tard.',
          )
        }
      })
    return () => {
      actif = false
    }
  }, [utilisateur])

  const conversation = useMemo(
    () => conversations?.find((element) => element.id === selectionId) ?? null,
    [conversations, selectionId],
  )

  async function selectionnerConversation(cible: Conversation) {
    setSelectionId(cible.id)
    setErreur(null)
    if (compterNonLus(cible) === 0) return
    try {
      const lue = await marquerConversationLue(
        cible.partenaireId,
        cible.id,
        utilisateur?.id,
      )
      setConversations((liste) =>
        liste?.map((element) =>
          element.id === lue.id
            ? { ...element, messages: lue.messages }
            : element,
        ) ?? liste,
      )
    } catch (cause: unknown) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Impossible de marquer les nouveaux messages comme lus.',
      )
    }
  }

  async function soumettreMessage(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    if (!conversation || !contenu.trim()) return
    setChargementEnvoi(true)
    setErreur(null)
    try {
      const nouveauMessage = await envoyerMessage(
        conversation.partenaireId,
        conversation.id,
        contenu,
      )
      setConversations((liste) =>
        liste?.map((element) =>
          element.id === conversation.id
            ? { ...element, messages: [...element.messages, nouveauMessage] }
            : element,
        ) ?? liste,
      )
      setContenu('')
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Le message n’a pas pu être envoyé. Réessayez.',
      )
    } finally {
      setChargementEnvoi(false)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Messagerie</h1>
        <p className="mt-1 text-sm text-slate-600">
          Échangez directement avec l’administration de l’EMIT.
        </p>
      </header>

      {erreur && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      )}

      {!conversations ? (
        !erreur && (
          <div
            className="grid min-h-[65vh] min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-[16rem_minmax(0,1fr)]"
            aria-label="Chargement de la messagerie"
          >
            <div className="space-y-3 border-b border-slate-200 p-4 md:border-r md:border-b-0">
              <Squelette className="h-5 w-32" />
              {[0, 1, 2].map((ligne) => (
                <Squelette key={ligne} className="h-16 rounded-xl" />
              ))}
            </div>
            <Squelette className="m-4 min-h-72 rounded-xl" />
          </div>
        )
      ) : conversations.length === 0 ? (
        <Carte className="py-12 text-center">
          <MessagesSquare className="mx-auto size-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 font-medium text-slate-900">Aucune conversation</p>
          <p className="mt-1 text-sm text-slate-600">
            Il n’y a pas encore de conversation avec l’administration.
          </p>
        </Carte>
      ) : (
        <div className="grid min-h-[65vh] min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="min-w-0 border-b border-slate-200 md:border-r md:border-b-0">
            <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800">
              Conversations
            </h2>
            <ul className="flex gap-2 overflow-x-auto p-2 md:flex-col">
              {conversations?.map((element) => {
                const dernierMessage = element.messages.at(-1)
                const nonLus = compterNonLus(element)
                return (
                  <li key={element.id} className="min-w-56 md:min-w-0">
                    <Bouton
                      type="button"
                      variante="personnalisee"
                      taille="moyen"
                      onClick={() => void selectionnerConversation(element)}
                      aria-pressed={element.id === selectionId}
                      className={cn(
                        '!flex !w-full !justify-start rounded-xl p-3 text-left transition-colors',
                        element.id === selectionId
                          ? 'bg-brand-50 text-brand-900'
                          : 'hover:bg-slate-50',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{element.titre}</span>
                        {nonLus > 0 && (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold text-white">
                            {nonLus}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block truncate text-xs text-slate-500">
                        {dernierMessage?.contenu ?? 'Aucun message'}
                      </span>
                    </Bouton>
                  </li>
                )
              })}
            </ul>
          </aside>

          <section className="flex min-w-0 flex-col">
            {conversation ? (
              <>
                <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                    <MessagesSquare className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">{conversation.titre}</h2>
                    <p className="text-xs text-slate-500">Administration EMIT</p>
                  </div>
                </header>
                <ol
                  className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-4"
                  aria-label="Messages de la conversation"
                >
                  {conversation.messages.map((message) => {
                    const envoye = message.expediteur === 'partenaire'
                    return (
                      <li
                        key={message.id}
                        className={cn('flex min-w-0', envoye ? 'justify-end' : 'justify-start')}
                      >
                        <article
                          className={cn(
                            'min-w-0 max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%]',
                            envoye
                              ? 'rounded-br-md bg-brand-700 text-white'
                              : 'rounded-bl-md bg-slate-100 text-slate-800',
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-6">
                            {message.contenu}
                          </p>
                          <p
                            className={cn(
                              'mt-1 flex items-center justify-end gap-1 text-[11px]',
                              envoye ? 'text-white/75' : 'text-slate-500',
                            )}
                          >
                            {formaterHorodatage(message.dateEnvoi)}
                            {envoye && <Check className="size-3" aria-label="Envoyé" />}
                          </p>
                        </article>
                      </li>
                    )
                  })}
                </ol>
                <form
                  onSubmit={soumettreMessage}
                  className="border-t border-slate-100 bg-white p-3 sm:p-4"
                >
                  <label htmlFor="nouveau-message" className="sr-only">
                    Votre message
                  </label>
                  <div className="flex min-w-0 items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 transition-colors focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100">
                    <ZoneDeTexte
                      id="nouveau-message"
                      ref={champMessageRef}
                      rows={1}
                      className="max-h-36 min-h-11 min-w-0 flex-1 resize-none border-0 bg-transparent px-3 py-2.5 leading-5 shadow-none focus:border-transparent focus:ring-0"
                      placeholder="Écrire un message…"
                      value={contenu}
                      onChange={(event) => setContenu(event.target.value)}
                      required
                    />
                    <Bouton
                      type="submit"
                      aria-label={chargementEnvoi ? 'Envoi du message en cours' : 'Envoyer le message'}
                      title="Envoyer le message"
                      chargement={chargementEnvoi}
                      disabled={!contenu.trim()}
                      className="h-11 !w-11 shrink-0 !rounded-xl !p-0 sm:!w-auto sm:!px-4"
                    >
                      {!chargementEnvoi && <Send className="size-4" aria-hidden="true" />}
                      <span className="hidden sm:inline">
                        {chargementEnvoi ? 'Envoi…' : 'Envoyer'}
                      </span>
                    </Bouton>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-slate-500">
                Sélectionnez une conversation pour afficher les messages.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
