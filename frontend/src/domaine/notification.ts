/** Notification destinée à l'utilisateur connecté. */
export interface Notification {
  id: string
  contenu: string
  lue: boolean
  /** Date de création (ISO). */
  dateCreation: string
}
