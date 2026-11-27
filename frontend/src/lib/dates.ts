const JOUR_MS = 1000 * 60 * 60 * 24

/**
 * Nombre entier de jours entre aujourd'hui et la date donnée.
 * Positif si la date est future, négatif si passée.
 */
export function joursRestants(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / JOUR_MS)
}

/** Formate une date ISO en français (jj/mm/aaaa), « — » si absente. */
export function formaterDate(iso: string | null): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('fr-FR').format(new Date(iso))
}

/** Formate une date ISO avec l'heure (ex. « 7 oct., 15:40 »). */
export function formaterDateHeure(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}
