/** Nature d'une proposition soumise par un partenaire. */
export type TypeProposition = 'PROJET' | 'STAGE' | 'ALTERNANCE'

/** Suivi d'une proposition côté administration. */
export type StatutProposition = 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE'

/** Projet soumis par un partenaire pour validation par l'administration. */
export interface PropositionProjet {
  id: string
  partenaireId: string
  titre: string
  description: string
  type: TypeProposition
  statut: StatutProposition
  /** Compétences requises sélectionnées dans le référentiel. */
  competencesSouhaitees?: string[]
  /** Date de soumission (ISO), absente du DTO projet courant. */
  dateSoumission: string | null
  motifRefus?: string | null
}

export const LIBELLES_TYPE_PROPOSITION: Record<TypeProposition, string> = {
  PROJET: 'Projet',
  STAGE: 'Stage',
  ALTERNANCE: 'Alternance',
}

export const LIBELLES_STATUT_PROPOSITION: Record<StatutProposition, string> = {
  EN_ATTENTE: 'En attente',
  VALIDEE: 'Validée',
  REFUSEE: 'Refusée',
}