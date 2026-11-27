import type { Notification } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'

interface NotificationApi {
  id: number
  contenu: string
  lue: boolean
  dateCreation: string
}

function convertirNotification(notification: NotificationApi): Notification {
  return {
    id: String(notification.id),
    contenu: notification.contenu,
    lue: notification.lue,
    dateCreation: notification.dateCreation,
  }
}

/** Récupère les notifications de l'utilisateur connecté. */
export async function obtenirNotifications(): Promise<Notification[]> {
  if (environnement.modeMaquette) return []

  const notifications = await appelerApi<NotificationApi[]>('/notifications')
  return notifications.map(convertirNotification)
}

/** Récupère le nombre de notifications non lues. */
export async function obtenirNombreNotificationsNonLues(): Promise<number> {
  if (environnement.modeMaquette) return 0

  const resultat = await appelerApi<{ nonLues: number }>('/notifications/non-lues')
  return resultat.nonLues
}

/** Marque une notification comme lue. */
export async function marquerNotificationLue(
  notificationId: string,
): Promise<Notification> {
  if (environnement.modeMaquette) {
    throw new Error('Les notifications ne sont pas disponibles en mode maquette.')
  }

  const notification = await appelerApi<NotificationApi>(
    `/notifications/${encodeURIComponent(notificationId)}/lue`,
    { method: 'PATCH' },
  )
  return convertirNotification(notification)
}

/** Marque toutes les notifications de l'utilisateur comme lues. */
export async function marquerToutesNotificationsLues(): Promise<void> {
  if (environnement.modeMaquette) return

  await appelerApi<void>('/notifications/lues', { method: 'PATCH' })
}
