/**
 * Retour (note + commentaire) laissé par un partenaire après la
 * clôture effective d'un projet (RG6).
 */
export interface Evaluation {
  id: string
  projetId: string
  partenaireId: string
  /** Note de 1 à 5. */
  note: number
  commentaire: string
  /** Date de l'évaluation (ISO). */
  date: string
}