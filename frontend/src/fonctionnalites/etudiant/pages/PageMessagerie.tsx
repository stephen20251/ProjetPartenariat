import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, MessagesSquare, RefreshCw, Send } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Squelette } from '@/composants/ui/Squelette'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'
import { formaterDateHeure } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { etudiantApi, messageErreur } from '../api/etudiant.api'
import { Avatar, Bandeau, EnTetePage, EtatVide } from '../composants/Elements'
import type { Contact, MessageEtudiant } from '../types'

const LIBELLES_ROLE: Record<Contact['role'], string> = {
  ADMIN: 'Administration',
  PARTENAIRE: 'Partenaire',
  ETUDIANT: 'Étudiant',
}

export default function PageMessagerieEtudiant() {
  const { utilisateur } = useAuth()
  const monId = Number(utilisateur?.id)
  const [parametres, setParametres] = useSearchParams()
  const [contacts, setContacts] = useState<Contact[] | null>(null)
  const [nonLus, setNonLus] = useState<Map<number, number>>(new Map())
  const [messages, setMessages] = useState<MessageEtudiant[] | null>(null)
  const [texte, setTexte] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const finRef = useRef<HTMLDivElement>(null)

  const actifId = Number(parametres.get('contact')) || null
  const contactActif = contacts?.find((c) => c.idUtilisateur === actifId) ?? null

  useEffect(() => {
    let actif = true
    Promise.all([etudiantApi.getContacts(), etudiantApi.getMessagesRecus()])
      .then(([c, recus]) => {
        if (!actif) return
        const compte = new Map<number, number>()
        for (const m of recus) {
          if (!m.lu) compte.set(m.expediteurId, (compte.get(m.expediteurId) ?? 0) + 1)
        }
        setNonLus(compte)
        setContacts(c)
      })
      .catch((cause) => {
        if (!actif) return
        setContacts([])
        setErreur(messageErreur(cause, 'Impossible de charger vos contacts.'))
      })
    return () => {
      actif = false
    }
  }, [])

  function chargerConversation(id: number) {
    return etudiantApi
      .getConversation(id)
      .then((liste) => {
        setMessages(liste)
        setNonLus((actuel) => {
          const suivant = new Map(actuel)
          suivant.delete(id)
          return suivant
        })
      })
      .catch((cause) => {
        setMessages([])
        setErreur(messageErreur(cause, 'Impossible de charger la conversation.'))
      })
  }

  useEffect(() => {
    if (actifId) void chargerConversation(actifId)
  }, [actifId])

  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  async function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const contenu = texte.trim()
    if (!actifId || !contenu) return
    setEnvoi(true)
    try {
      const message = await etudiantApi.envoyerMessage(actifId, contenu)
      setMessages((liste) => [...(liste ?? []), message])
      setTexte('')
    } catch (cause) {
      setErreur(messageErreur(cause, 'Le message n’a pas pu être envoyé.'))
    } finally {
      setEnvoi(false)
    }
  }

  function ouvrir(id: number | null) {
    if (id !== actifId) setMessages(null)
    setParametres(id ? { contact: String(id) } : {}, { replace: true })
  }

  return (
    <div className="space-y-6">
      <EnTetePage
        titre="Messagerie"
        description="Échangez avec l’administration et avec les étudiants de votre réseau."
      />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      <Carte className="grid min-h-[32rem] overflow-hidden p-0 md:grid-cols-[18rem_1fr]">
        {/* Liste des contacts */}
        <div className={cn('border-slate-100 md:border-r', actifId !== null && 'hidden md:block')}>
          <p className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">Contacts</p>
          {contacts === null ? (
            <div className="space-y-2 p-3">{[0, 1, 2].map((i) => <Squelette key={i} className="h-12" />)}</div>
          ) : contacts.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">
              Aucun contact. Connectez-vous à d’autres étudiants depuis le réseau social pour pouvoir leur écrire.
            </p>
          ) : (
            <ul className="max-h-[30rem] overflow-y-auto p-2">
              {contacts.map((c) => {
                const n = nonLus.get(c.idUtilisateur) ?? 0
                return (
                  <li key={c.idUtilisateur}>
                    <button
                      type="button"
                      onClick={() => ouvrir(c.idUtilisateur)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors',
                        c.idUtilisateur === actifId ? 'bg-brand-50' : 'hover:bg-slate-50',
                      )}
                    >
                      <Avatar nom={c.nomAffiche} taille="petit" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">{c.nomAffiche}</span>
                        <span className="block text-xs text-slate-500">{LIBELLES_ROLE[c.role]}</span>
                      </span>
                      {n > 0 && (
                        <span className="rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white">{n}</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Conversation */}
        <div className={cn('flex min-w-0 flex-col', !actifId && 'hidden md:flex')}>
          {!actifId ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <EtatVide Icone={MessagesSquare} titre="Sélectionnez une conversation">
                Choisissez un contact pour afficher vos échanges.
              </EtatVide>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <button
                  type="button"
                  onClick={() => ouvrir(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 md:hidden"
                  aria-label="Retour aux contacts"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <p className="flex-1 truncate font-medium text-slate-900">{contactActif?.nomAffiche ?? 'Conversation'}</p>
                <button
                  type="button"
                  onClick={() => void chargerConversation(actifId)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label="Actualiser la conversation"
                  title="Actualiser"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4" aria-live="polite">
                {messages === null ? (
                  <div className="space-y-3">
                    <Squelette className="h-10 w-2/3" />
                    <Squelette className="ml-auto h-10 w-1/2" />
                  </div>
                ) : messages.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">Aucun message. Écrivez le premier !</p>
                ) : (
                  messages.map((m) => {
                    const moi = m.expediteurId === monId
                    return (
                      <div key={m.id} className={cn('flex', moi ? 'justify-end' : 'justify-start')}>
                        <div
                          className={cn(
                            'max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-xs',
                            moi ? 'rounded-br-sm bg-brand-700 text-white' : 'rounded-bl-sm bg-white text-slate-800',
                          )}
                        >
                          <p className="whitespace-pre-line">{m.contenu}</p>
                          <p className={cn('mt-1 text-[11px]', moi ? 'text-white/70' : 'text-slate-400')}>
                            {formaterDateHeure(m.dateEnvoi)}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={finRef} />
              </div>

              <form onSubmit={(e) => void envoyer(e)} className="flex items-end gap-2 border-t border-slate-100 p-3">
                <ZoneDeTexte
                  value={texte}
                  onChange={(e) => setTexte(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      e.currentTarget.form?.requestSubmit()
                    }
                  }}
                  rows={2}
                  placeholder="Votre message… (Entrée pour envoyer)"
                  aria-label="Votre message"
                  className="resize-none"
                />
                <Bouton type="submit" chargement={envoi} disabled={!texte.trim()} aria-label="Envoyer">
                  <Send className="size-4" aria-hidden="true" />
                </Bouton>
              </form>
            </>
          )}
        </div>
      </Carte>
    </div>
  )
}
