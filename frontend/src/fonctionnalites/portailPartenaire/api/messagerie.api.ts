import type { Conversation, Message } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import { etatMaquette } from './etat-maquette'

interface ContactApi {
  idUtilisateur: number
  nomAffiche: string
  role: string
}

interface MessageApi {
  id: number
  expediteurId: number
  expediteurNom: string
  destinataireId: number
  destinataireNom: string
  contenu: string
  dateEnvoi: string
  lu: boolean
}

function convertirMessage(
  message: MessageApi,
  conversationId: string,
  utilisateurId: string,
): Message {
  return {
    id: String(message.id),
    conversationId,
    expediteur:
      String(message.expediteurId) === utilisateurId
        ? 'partenaire'
        : 'administration',
    contenu: message.contenu,
    dateEnvoi: message.dateEnvoi,
    lu: message.lu,
  }
}

function copierConversation(conversation: Conversation): Conversation {
  return {
    ...conversation,
    messages: conversation.messages.map((message) => ({ ...message })),
  }
}

/** Liste les conversations du partenaire avec l’administration. */
export async function obtenirConversations(
  partenaireId: string,
  utilisateurId?: string,
): Promise<Conversation[]> {
  if (!environnement.modeMaquette) {
    if (!utilisateurId) {
      throw new Error('Utilisateur connecté introuvable.')
    }
    const [contacts, recus, envoyes] = await Promise.all([
      appelerApi<ContactApi[]>('/messages/contacts'),
      appelerApi<MessageApi[]>('/messages/recus'),
      appelerApi<MessageApi[]>('/messages/envoyes'),
    ])
    const messagesParContact = new Map<string, Message[]>()

    for (const message of [...recus, ...envoyes]) {
      const interlocuteurId =
        String(message.expediteurId) === utilisateurId
          ? String(message.destinataireId)
          : String(message.expediteurId)
      const messages = messagesParContact.get(interlocuteurId) ?? []
      messages.push(
        convertirMessage(message, interlocuteurId, utilisateurId),
      )
      messagesParContact.set(interlocuteurId, messages)
    }

    return contacts
      .filter((contact) => contact.role === 'ADMIN')
      .map((contact) => {
        const id = String(contact.idUtilisateur)
        const messages = messagesParContact.get(id) ?? []
        messages.sort((a, b) => a.dateEnvoi.localeCompare(b.dateEnvoi))
        return {
          id,
          partenaireId,
          titre: contact.nomAffiche,
          messages,
        }
      })
  }

  return etatMaquette.conversations
    .filter((conversation) => conversation.partenaireId === partenaireId)
    .map(copierConversation)
}

/** Marque comme lus les messages reçus dans une conversation. */
export async function marquerConversationLue(
  partenaireId: string,
  conversationId: string,
  utilisateurId?: string,
): Promise<Conversation> {
  if (!environnement.modeMaquette) {
    if (!utilisateurId) {
      throw new Error('Utilisateur connecté introuvable.')
    }
    const messages = await appelerApi<MessageApi[]>(
      `/messages/conversation/${encodeURIComponent(conversationId)}`,
    )
    return {
      id: conversationId,
      partenaireId,
      titre: conversationId,
      messages: messages.map((message) =>
        convertirMessage(message, conversationId, utilisateurId),
      ),
    }
  }

  const conversation = etatMaquette.conversations.find(
    (element) =>
      element.id === conversationId && element.partenaireId === partenaireId,
  )
  if (!conversation) {
    throw new Error('Conversation introuvable')
  }
  conversation.messages.forEach((message) => {
    if (message.expediteur === 'administration') message.lu = true
  })
  return copierConversation(conversation)
}

/** Envoie un message à l’administration dans une conversation existante. */
export async function envoyerMessage(
  partenaireId: string,
  conversationId: string,
  contenu: string,
): Promise<Message> {
  if (!environnement.modeMaquette) {
    const destinataireId = Number(conversationId)
    if (!Number.isSafeInteger(destinataireId) || destinataireId <= 0) {
      throw new Error('Destinataire invalide')
    }
    const texte = contenu.trim()
    if (!texte) {
      throw new Error('Le message ne peut pas être vide')
    }
    const message = await appelerApi<MessageApi>('/messages', {
      method: 'POST',
      body: JSON.stringify({ destinataireId, contenu: texte }),
    })
    return {
      id: String(message.id),
      conversationId,
      expediteur: 'partenaire',
      contenu: message.contenu,
      dateEnvoi: message.dateEnvoi,
      lu: message.lu,
    }
  }

  const conversation = etatMaquette.conversations.find(
    (element) =>
      element.id === conversationId && element.partenaireId === partenaireId,
  )
  if (!conversation) {
    throw new Error('Conversation introuvable')
  }
  const texte = contenu.trim()
  if (!texte) {
    throw new Error('Le message ne peut pas être vide')
  }

  const message: Message = {
    id: crypto.randomUUID(),
    conversationId,
    expediteur: 'partenaire',
    contenu: texte,
    dateEnvoi: new Date().toISOString(),
    lu: true,
  }
  conversation.messages.push(message)
  return { ...message }
}
