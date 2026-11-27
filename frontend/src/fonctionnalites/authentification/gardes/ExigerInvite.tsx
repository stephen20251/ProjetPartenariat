import { useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../contexte/AuthContext'
import { ACCUEIL_PAR_ROLE } from '../types'

/**
 * Garde de route : réserve une page aux visiteurs non connectés
 * (ex. la page de connexion).
 *
 * Un visiteur déjà authentifié à l'arrivée est redirigé vers le tableau
 * de bord. En revanche, si la session est établie pendant le séjour sur la
 * page (connexion en cours), la garde reste neutre et laisse la page gérer
 * la redirection vers la page d'origine — évite la course entre deux
 * redirections (state « depuis » mémorisé par ExigerAuthentification).
 */
export function ExigerInvite({ children }: { children: ReactNode }) {
  const { estConnecte, utilisateur } = useAuth()
  const [etatInitial] = useState(estConnecte)

  if (!etatInitial && estConnecte) {
    return null
  }

  if (estConnecte) {
    const destination = utilisateur
      ? ACCUEIL_PAR_ROLE[utilisateur.role]
      : '/'
    return <Navigate to={destination} replace />
  }

  return children
}