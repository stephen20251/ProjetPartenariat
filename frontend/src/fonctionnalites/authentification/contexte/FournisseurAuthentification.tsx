import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import {
  connexion as connexionApi,
  deconnexion as deconnexionApi,
  inscrireEtudiant as inscrireEtudiantApi,
  inscrirePartenaire as inscrirePartenaireApi,
} from '../api/authentification.api'
import { ContexteAuthentification } from './AuthContext'
import type {
  IdentifiantsConnexion,
  InscriptionEtudiant,
  InscriptionPartenaire,
  Session,
  Utilisateur,
} from '../types'

const CLE_STOCKAGE = 'emit.session'

/** Restaure la session conservée dans localStorage, avec une validation minimale. */
function lireSessionStockee(): Session | null {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE)
    if (!brut) return null
    const session = JSON.parse(brut) as Session
    if (!session.jeton || !session.utilisateur?.id) return null
    if (session.expireLe && session.expireLe <= Date.now()) {
      localStorage.removeItem(CLE_STOCKAGE)
      return null
    }
    return session
  } catch {
    return null
  }
}

/**
 * Fournit l'état d'authentification à toute l'application.
 * La session persistée est restaurée synchroniquement au chargement.
 */
export function FournisseurAuthentification({
  children,
}: {
  children: ReactNode
}) {
  const [session, setSession] = useState<Session | null>(() =>
    lireSessionStockee(),
  )

  const gererConnexion = useCallback(
    async (identifiants: IdentifiantsConnexion): Promise<Utilisateur> => {
      const nouvelleSession = await connexionApi(identifiants)
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(nouvelleSession))
      setSession(nouvelleSession)
      return nouvelleSession.utilisateur
    },
    [],
  )

  const gererInscriptionEtudiant = useCallback(
    async (inscription: InscriptionEtudiant): Promise<Utilisateur> => {
      const nouvelleSession = await inscrireEtudiantApi(inscription)
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(nouvelleSession))
      setSession(nouvelleSession)
      return nouvelleSession.utilisateur
    },
    [],
  )

  const gererInscriptionPartenaire = useCallback(
    async (inscription: InscriptionPartenaire): Promise<Utilisateur> => {
      const nouvelleSession = await inscrirePartenaireApi(inscription)
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(nouvelleSession))
      setSession(nouvelleSession)
      return nouvelleSession.utilisateur
    },
    [],
  )

  const gererDeconnexion = useCallback(async () => {
    await deconnexionApi()
    localStorage.removeItem(CLE_STOCKAGE)
    setSession(null)
  }, [])

  const valeur = {
    utilisateur: session?.utilisateur ?? null,
    estConnecte: session !== null,
    connexion: gererConnexion,
    inscrireEtudiant: gererInscriptionEtudiant,
    inscrirePartenaire: gererInscriptionPartenaire,
    deconnexion: gererDeconnexion,
  }

  return (
    <ContexteAuthentification.Provider value={valeur}>
      {children}
    </ContexteAuthentification.Provider>
  )
}