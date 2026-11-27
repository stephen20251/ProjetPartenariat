import type { Competence } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'

interface CompetenceApi {
  id: number
  nom: string
}

/** Liste les compétences proposées par le référentiel backend. */
export async function obtenirCompetences(): Promise<Competence[]> {
  if (environnement.modeMaquette) return []

  const competences = await appelerApi<CompetenceApi[]>('/competences')
  return competences.map((competence) => ({
    id: String(competence.id),
    nom: competence.nom,
  }))
}
