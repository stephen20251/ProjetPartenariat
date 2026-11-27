/** Statut d'un contrat (backend : ACTIF, RENOUVELLEMENT_DEMANDE, EXPIRE, RESILIE). */
export type EtatContrat =
  | 'ACTIF'
  | 'RENOUVELLEMENT_DEMANDE'
  | 'EXPIRE'
  | 'RESILIE'

/** Convention liant l'établissement à un partenaire sur une période. */
export interface Contrat {
  id: string
  partenaireId: string
  intitule: string
  /** Date de début (ISO). */
  dateDebut: string
  /** Date de fin (ISO). */
  dateFin: string
  etat: EtatContrat
  /** Date de la demande de renouvellement, si formulée. */
  dateDemandeRenouvellement: string | null
  /** Motif de la demande de renouvellement, si formulée. */
  motifRenouvellement?: string | null
}

export const LIBELLES_ETAT_CONTRAT: Record<EtatContrat, string> = {
  ACTIF: 'Actif',
  RENOUVELLEMENT_DEMANDE: 'Renouvellement demandé',
  EXPIRE: 'Expiré',
  RESILIE: 'Résilié',
}