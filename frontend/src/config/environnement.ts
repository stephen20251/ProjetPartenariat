interface Environnement {
  /** URL de base de l'API backend (variable d'environnement VITE_URL_API). */
  urlApi: string
  /**
   * Active les données simulées quand VITE_MODE_MAQUETTE=true.
   */
  modeMaquette: boolean
}

export const environnement: Environnement = {
  urlApi: import.meta.env.VITE_URL_API ?? '/api',
  modeMaquette: import.meta.env.VITE_MODE_MAQUETTE === 'true',
}