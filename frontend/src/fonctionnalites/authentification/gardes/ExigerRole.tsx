import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../contexte/AuthContext'
import { ACCUEIL_PAR_ROLE } from '../types'
import type { Role } from '../types'

/**
 * Garde de route : limite une zone à un rôle précis.
 * - Utilisateur anonyme : redirection vers /connexion en mémorisant
 *   la page d'origine (retour automatique après connexion).
 * - Rôle différent : redirection vers l'accueil de l'utilisateur.
 */
export function ExigerRole({ role }: { role: Role }) {
  const { utilisateur } = useAuth()
  const emplacement = useLocation()

  if (!utilisateur) {
    return (
      <Navigate
        to="/connexion"
        state={{ depuis: emplacement.pathname }}
        replace
      />
    )
  }

  if (utilisateur.role !== role) {
    return <Navigate to={ACCUEIL_PAR_ROLE[utilisateur.role]} replace />
  }

  return <Outlet />
}