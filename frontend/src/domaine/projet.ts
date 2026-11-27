/** Cycle de vie d'un projet étudiant proposé par un partenaire. */
export type EtatProjet = 'EN_ATTENTE' | 'EN_COURS' | 'TERMINE' | 'REJETE'

/** Type d'un projet proposé par un partenaire. */
export type TypeProjet = 'PROJET' | 'STAGE' | 'ALTERNANCE'

/** Projet réalisé dans le cadre d'un partenariat. */
export interface Projet {
  id: string
  partenaireId: string
  titre: string
  description: string
  type?: TypeProjet
  etat: EtatProjet
  /** Avancement en pourcentage (0 à 100). */
  tauxAvancement: number
  /** Date de début (ISO), si démarré. */
  dateDebut: string | null
  /** Date de clôture (ISO), si terminé. */
  dateFin: string | null
  dateCloture?: string | null
}

export const LIBELLES_ETAT_PROJET: Record<EtatProjet, string> = {
  EN_ATTENTE: 'En attente',
  EN_COURS: 'En cours',
  TERMINE: 'Terminé',
  REJETE: 'Rejeté',
}