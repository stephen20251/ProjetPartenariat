/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de base de l'API backend. */
  readonly VITE_URL_API?: string
  /** Active les données simulées tant que l'API n'est pas branchée. */
  readonly VITE_MODE_MAQUETTE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}