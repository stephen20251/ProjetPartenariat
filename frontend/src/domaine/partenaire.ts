/** Statut d'un partenaire (RG2 : calculé selon les projets réalisés). */
export type StatutPartenaire = 'ACTIF' | 'INACTIF'

/** Entreprise ou organisation collaborant avec l'établissement. */
export interface Partenaire {
  id: string
  nomEntreprise: string
  secteur: string
  telephone: string
  emailContact: string
  adresse?: string | null
  description?: string | null
  statut: StatutPartenaire
}

export const LIBELLES_STATUT_PARTENAIRE: Record<StatutPartenaire, string> = {
  ACTIF: 'Actif',
  INACTIF: 'Inactif',
}