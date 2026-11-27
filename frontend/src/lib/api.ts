import { environnement } from '@/config/environnement'

const CLE_STOCKAGE_SESSION = 'emit.session'

interface SessionStockee {
  jeton: string
}

export class ErreurApi extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ErreurApi'
  }
}

function lireJeton(): string {
  const brut = localStorage.getItem(CLE_STOCKAGE_SESSION)
  if (!brut) {
    throw new ErreurApi('Votre session a expiré. Reconnectez-vous.')
  }

  try {
    const session = JSON.parse(brut) as Partial<SessionStockee>
    if (typeof session.jeton !== 'string' || !session.jeton) {
      throw new ErreurApi('Votre session est invalide. Reconnectez-vous.')
    }
    return session.jeton
  } catch (cause) {
    if (cause instanceof ErreurApi) throw cause
    throw new ErreurApi('Votre session est invalide. Reconnectez-vous.')
  }
}

export async function appelerApi<T>(
  chemin: string,
  options: RequestInit = {},
): Promise<T> {
  const entetes = new Headers(options.headers)
  entetes.set('Authorization', `Bearer ${lireJeton()}`)

  // FormData : le navigateur fixe lui-même le Content-Type multipart (avec boundary)
  if (
    options.body !== undefined &&
    !(options.body instanceof FormData) &&
    !entetes.has('Content-Type')
  ) {
    entetes.set('Content-Type', 'application/json')
  }

  let reponse: Response
  try {
    reponse = await fetch(
      `${environnement.urlApi.replace(/\/+$/, '')}${chemin}`,
      { ...options, headers: entetes },
    )
  } catch (cause) {
    if (cause instanceof TypeError) {
      throw new ErreurApi('Le serveur est injoignable. Vérifiez le backend.')
    }
    throw cause
  }

  if (reponse.status === 204) return undefined as T

  let corps: unknown
  try {
    corps = await reponse.json()
  } catch {
    throw new ErreurApi('Le serveur a renvoyé une réponse illisible.')
  }

  if (!reponse.ok) {
    const details =
      corps && typeof corps === 'object'
        ? (corps as Record<string, unknown>)
        : null
    const message =
      typeof details?.message === 'string'
        ? details.message
        : `La requête a échoué (HTTP ${reponse.status}).`
    throw new ErreurApi(message)
  }

  return corps as T
}

/** Télécharge une ressource binaire protégée (ex. un CV) avec le jeton de session. */
export async function obtenirFichier(chemin: string): Promise<Blob> {
  let reponse: Response
  try {
    reponse = await fetch(
      `${environnement.urlApi.replace(/\/+$/, '')}${chemin}`,
      { headers: { Authorization: `Bearer ${lireJeton()}` } },
    )
  } catch {
    throw new ErreurApi('Le serveur est injoignable. Vérifiez le backend.')
  }
  if (!reponse.ok) {
    let message = `Le téléchargement a échoué (HTTP ${reponse.status}).`
    try {
      const corps = (await reponse.json()) as { message?: unknown }
      if (typeof corps.message === 'string') message = corps.message
    } catch {
      // corps non JSON : on garde le message générique
    }
    throw new ErreurApi(message)
  }
  return reponse.blob()
}
