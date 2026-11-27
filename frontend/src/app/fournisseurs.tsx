import type { ReactNode } from 'react'
import { FournisseurAuthentification } from '@/fonctionnalites/authentification/contexte/FournisseurAuthentification'

interface FournisseursApplicationProps {
  children: ReactNode
}

/**
 * Regroupe les fournisseurs globaux de l'application.
 * Ajouter ici les futurs providers (React Query, thème, i18n, …).
 */
export function FournisseursApplication({ children }: FournisseursApplicationProps) {
  return <FournisseurAuthentification>{children}</FournisseurAuthentification>
}