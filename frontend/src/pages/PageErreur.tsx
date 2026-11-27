import { TriangleAlert } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'

/**
 * Page d'erreur globale (errorElement du routeur) : intercepte les erreurs
 * de rendu pour éviter un écran blanc.
 */
export function PageErreur() {
  const erreur = useRouteError()

  let message = 'Une erreur inattendue est survenue. Veuillez réessayer.'
  if (isRouteErrorResponse(erreur)) {
    message =
      erreur.status === 404
        ? 'La page demandée est introuvable.'
        : `Erreur ${erreur.status} — ${erreur.statusText}`
  } else if (erreur instanceof Error && erreur.message) {
    message = erreur.message
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <TriangleAlert className="size-10 text-amber-500" aria-hidden="true" />
      <h1 className="text-2xl font-semibold text-slate-900">
        Oups, quelque chose s'est mal passé
      </h1>
      <p className="max-w-md text-sm text-slate-600">{message}</p>
      <Bouton onClick={() => window.location.assign('/')}>
        Revenir à l'accueil
      </Bouton>
    </div>
  )
}