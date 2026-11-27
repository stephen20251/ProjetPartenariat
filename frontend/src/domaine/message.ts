/** Expéditeur d'un message dans une conversation. */
export type ExpediteurMessage = 'partenaire' | 'administration'

/** Message échangé entre un partenaire et l'administration. */
export interface Message {
  id: string
  conversationId: string
  expediteur: ExpediteurMessage
  contenu: string
  /** Date d'envoi (ISO). */
  dateEnvoi: string
  lu: boolean
}

/** Fil de discussion entre un partenaire et l'administration. */
export interface Conversation {
  id: string
  partenaireId: string
  titre: string
  messages: Message[]
}