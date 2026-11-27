import { useEffect, useRef, useState } from 'react'
import { Bell, Check, CheckCheck, LoaderCircle, RefreshCw } from 'lucide-react'
import type { Notification } from '@/domaine'
import { environnement } from '@/config/environnement'
import {
  marquerNotificationLue,
  marquerToutesNotificationsLues,
  obtenirNombreNotificationsNonLues,
  obtenirNotifications,
} from '../api/notification.api'

function formaterDate(date: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(date))
}

/** Menu des notifications de l'utilisateur partenaire connecté. */
export function CentreNotifications() {
  const [ouvert, setOuvert] = useState(false)
  const [notifications, setNotifications] = useState<Notification[] | null>(null)
  const [nonLues, setNonLues] = useState(0)
  const [chargement, setChargement] = useState(false)
  const [actionEnCours, setActionEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const conteneurRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (environnement.modeMaquette) return

    let actif = true
    obtenirNombreNotificationsNonLues()
      .then((nombre) => {
        if (actif) setNonLues(nombre)
      })
      .catch(() => {
        if (actif) setErreur('Le compteur de notifications est indisponible.')
      })
    return () => {
      actif = false
    }
  }, [])

  useEffect(() => {
    if (!ouvert) return
    const fermerAuClicExterieur = (evenement: MouseEvent) => {
      if (
        evenement.target instanceof Node &&
        !conteneurRef.current?.contains(evenement.target)
      ) {
        setOuvert(false)
      }
    }
    const fermerAvecEchap = (evenement: KeyboardEvent) => {
      if (evenement.key === 'Escape') setOuvert(false)
    }
    document.addEventListener('mousedown', fermerAuClicExterieur)
    document.addEventListener('keydown', fermerAvecEchap)
    return () => {
      document.removeEventListener('mousedown', fermerAuClicExterieur)
      document.removeEventListener('keydown', fermerAvecEchap)
    }
  }, [ouvert])

  async function chargerNotifications() {
    if (environnement.modeMaquette) {
      setNotifications([])
      return
    }

    setChargement(true)
    setErreur(null)
    try {
      const [liste, nombre] = await Promise.all([
        obtenirNotifications(),
        obtenirNombreNotificationsNonLues(),
      ])
      setNotifications(liste)
      setNonLues(nombre)
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Impossible de charger les notifications.',
      )
    } finally {
      setChargement(false)
    }
  }

  async function basculerMenu() {
    const prochainEtat = !ouvert
    setOuvert(prochainEtat)
    if (prochainEtat) await chargerNotifications()
  }

  async function marquerLue(notification: Notification) {
    if (notification.lue) return
    setActionEnCours(true)
    setErreur(null)
    try {
      const miseAJour = await marquerNotificationLue(notification.id)
      setNotifications((liste) =>
        liste?.map((element) => (element.id === miseAJour.id ? miseAJour : element)) ?? liste,
      )
      setNonLues((nombre) => Math.max(0, nombre - 1))
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Impossible de marquer la notification comme lue.',
      )
    } finally {
      setActionEnCours(false)
    }
  }

  async function toutMarquerLu() {
    if (nonLues === 0) return
    setActionEnCours(true)
    setErreur(null)
    try {
      await marquerToutesNotificationsLues()
      setNotifications((liste) => liste?.map((element) => ({ ...element, lue: true })) ?? liste)
      setNonLues(0)
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Impossible de marquer les notifications comme lues.',
      )
    } finally {
      setActionEnCours(false)
    }
  }

  return (
    <div className="relative" ref={conteneurRef}>
      <button
        type="button"
        onClick={() => void basculerMenu()}
        aria-label={
          nonLues > 0
            ? `Notifications, ${nonLues} non lue${nonLues > 1 ? 's' : ''}`
            : 'Notifications'
        }
        aria-expanded={ouvert}
        aria-haspopup="dialog"
        className="relative flex size-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        <Bell className="size-5" aria-hidden="true" />
        {nonLues > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
            {nonLues > 99 ? '99+' : nonLues}
          </span>
        )}
      </button>

      {ouvert && (
        <section
          role="dialog"
          aria-label="Notifications"
          className="absolute top-12 right-0 z-30 flex max-h-[min(32rem,calc(100svh-6rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">
                {nonLues} non lue{nonLues > 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void chargerNotifications()}
                disabled={chargement}
                aria-label="Actualiser les notifications"
                title="Actualiser"
                className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
              </button>
              {!environnement.modeMaquette && nonLues > 0 && (
                <button
                  type="button"
                  onClick={() => void toutMarquerLu()}
                  disabled={actionEnCours}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                >
                  <CheckCheck className="size-4" aria-hidden="true" />
                  Tout lire
                </button>
              )}
            </div>
          </header>

          {erreur && (
            <p role="alert" className="mx-3 mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {erreur}
            </p>
          )}

          <div className="overflow-y-auto">
            {chargement && !notifications ? (
              <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500">
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Chargement…
              </div>
            ) : notifications?.length ? (
              <ul className="divide-y divide-slate-100">
                {notifications.map((notification) => (
                  <li
                    key={notification.id}
                    className={notification.lue ? 'px-4 py-3' : 'bg-brand-50/60 px-4 py-3'}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={
                          notification.lue
                            ? 'mt-1.5 size-2 shrink-0 rounded-full bg-slate-300'
                            : 'mt-1.5 size-2 shrink-0 rounded-full bg-brand-600'
                        }
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="whitespace-pre-wrap break-words text-sm text-slate-800">
                          {notification.contenu}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formaterDate(notification.dateCreation)}
                        </p>
                      </div>
                      {!notification.lue && (
                        <button
                          type="button"
                          onClick={() => void marquerLue(notification)}
                          disabled={actionEnCours}
                          aria-label="Marquer comme lue"
                          title="Marquer comme lue"
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-brand-700 hover:bg-brand-100 disabled:opacity-50"
                        >
                          <Check className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-8 text-center text-sm text-slate-500">
                {environnement.modeMaquette
                  ? 'Les notifications apparaîtront ici lorsque le backend sera activé.'
                  : 'Vous n’avez aucune notification.'}
              </p>
            )}
          </div>
          {chargement && notifications && (
            <p className="border-t border-slate-100 px-4 py-2 text-center text-xs text-slate-500">
              Actualisation…
            </p>
          )}
        </section>
      )}
    </div>
  )
}
