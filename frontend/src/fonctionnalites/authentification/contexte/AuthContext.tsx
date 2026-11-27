import { createContext, useContext } from 'react'
import type {
  IdentifiantsConnexion,
  InscriptionEtudiant,
  InscriptionPartenaire,
  Utilisateur,
} from '../types'

interface ValeurAuthentification {
  /** Utilisateur connecté, ou null si anonyme. */
  utilisateur: Utilisateur | null
  estConnecte: boolean
  connexion: (identifiants: IdentifiantsConnexion) => Promise<Utilisateur>
  inscrireEtudiant: (inscription: InscriptionEtudiant) => Promise<Utilisateur>
  inscrirePartenaire: (inscription: InscriptionPartenaire) => Promise<Utilisateur>
  deconnexion: () => Promise<void>
}

export const ContexteAuthentification =
  createContext<ValeurAuthentification | null>(null)

/** Accès à l'authentification au sein de l'arbre React. */
export function useAuth(): ValeurAuthentification {
  const contexte = useContext(ContexteAuthentification)
  if (!contexte) {
    throw new Error('useAuth doit être utilisé dans <FournisseurAuthentification>')
  }
  return contexte
}