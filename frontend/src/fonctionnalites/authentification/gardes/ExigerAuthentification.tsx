import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../contexte/AuthContext'

/**
 * Garde de route : protège les routes d'une zone active.
 * - Utilisateur anonyme : redirection vers /connexion en mémorisant
 *   la page d'origine (retour automatique après connexion).
 */
export function ExigerAuthentification() {
  const { estConnecte } = useAuth()
  const emplacement = useLocation()

  if (!estConnecte) {
    return (
      <Navigate
        to="/connexion"
        state={{ depuis: emplacement.pathname }}
        replace
      />
    )
  }

  return <Outlet />
}