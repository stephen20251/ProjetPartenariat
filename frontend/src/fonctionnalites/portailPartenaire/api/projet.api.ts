import type { Projet } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import { etatMaquette } from './etat-maquette'

interface ProjetApi {
  id: number
  titre: string
  description: string | null
  idPartenaire: number
  type: Projet['type'] | null
  statut: Projet['etat']
  tauxAvancement: number
  dateDebut: string | null
  dateFin: string | null
  dateCloture: string | null
}

function convertirProjet(projet: ProjetApi): Projet {
  return {
    id: String(projet.id),
    partenaireId: String(projet.idPartenaire),
    titre: projet.titre,
    description: projet.description ?? '',
    type: projet.type ?? 'PROJET',
    etat: projet.statut,
    tauxAvancement: projet.tauxAvancement,
    dateDebut: projet.dateDebut,
    dateFin: projet.dateCloture ?? projet.dateFin,
    dateCloture: projet.dateCloture,
  }
}

/**
 * Liste les projets d'un partenaire.
 */
export async function obtenirProjets(partenaireId: string): Promise<Projet[]> {
  if (!environnement.modeMaquette) {
    const projets = await appelerApi<ProjetApi[]>('/partenaires/me/historique')
    return projets.map(convertirProjet)
  }

  return etatMaquette.projets
    .filter((projet) => projet.partenaireId === partenaireId)
    .map((projet) => ({ ...projet }))
}

/** Récupère un projet appartenant au partenaire connecté. */
export async function obtenirProjet(
  partenaireId: string,
  projetId: string,
): Promise<Projet> {
  if (!environnement.modeMaquette) {
    const projet = await appelerApi<ProjetApi>(
      `/projets/${encodeURIComponent(projetId)}`,
    )
    if (String(projet.idPartenaire) !== partenaireId) {
      throw new Error('Ce projet ne fait pas partie de votre organisation.')
    }
    return convertirProjet(projet)
  }

  const projet = etatMaquette.projets.find(
    (element) => element.id === projetId && element.partenaireId === partenaireId,
  )
  if (!projet) {
    throw new Error('Projet introuvable')
  }
  return { ...projet }
}