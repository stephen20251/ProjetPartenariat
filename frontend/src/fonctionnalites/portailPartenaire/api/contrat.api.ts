import type { Contrat } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import { etatMaquette } from './etat-maquette'

interface ContratApi {
  id: number
  idPartenaire: number
  objet: string | null
  dateDebut: string
  dateFin: string
  statut: Contrat['etat']
  dateDemandeRenouvellement: string | null
  motifRenouvellement: string | null
}

function convertirContrat(contrat: ContratApi): Contrat {
  return {
    id: String(contrat.id),
    partenaireId: String(contrat.idPartenaire),
    intitule: contrat.objet ?? 'Contrat de partenariat',
    dateDebut: contrat.dateDebut,
    dateFin: contrat.dateFin,
    etat: contrat.statut,
    dateDemandeRenouvellement: contrat.dateDemandeRenouvellement,
    motifRenouvellement: contrat.motifRenouvellement,
  }
}

/**
 * Liste les contrats d'un partenaire.
 */
export async function obtenirContrats(
  partenaireId: string,
): Promise<Contrat[]> {
  if (!environnement.modeMaquette) {
    const contrats = await appelerApi<ContratApi[]>('/contrats')
    return contrats.map(convertirContrat)
  }

  return etatMaquette.contrats
    .filter((contrat) => contrat.partenaireId === partenaireId)
    .map((contrat) => ({ ...contrat }))
}

/**
 * Récupère le détail d'un contrat.
 * À brancher sur `GET /contrats/:id` dès que le backend existe.
 */
export async function obtenirContrat(contratId: string): Promise<Contrat> {
  if (!environnement.modeMaquette) {
    const contrat = await appelerApi<ContratApi>(
      `/contrats/${encodeURIComponent(contratId)}`,
    )
    return convertirContrat(contrat)
  }

  const contrat = etatMaquette.contrats.find((c) => c.id === contratId)
  if (!contrat) {
    throw new Error('Contrat introuvable')
  }
  return { ...contrat }
}

/**
 * Demande le renouvellement d'un contrat.
 */
export async function demanderRenouvellement(
  contratId: string,
  motif?: string,
): Promise<Contrat> {
  if (!environnement.modeMaquette) {
    const contrat = await appelerApi<ContratApi>(
      `/contrats/${encodeURIComponent(contratId)}/renouvellement`,
      {
        method: 'POST',
        body: JSON.stringify({ motif: motif?.trim() || null }),
      },
    )
    return convertirContrat(contrat)
  }

  const contrat = etatMaquette.contrats.find((c) => c.id === contratId)
  if (!contrat) {
    throw new Error('Contrat introuvable')
  }
  if (contrat.etat !== 'ACTIF' && contrat.etat !== 'EXPIRE') {
    throw new Error('Ce contrat ne peut pas faire l’objet d’une demande de renouvellement')
  }
  contrat.etat = 'RENOUVELLEMENT_DEMANDE'
  contrat.dateDemandeRenouvellement = new Date().toISOString()
  contrat.motifRenouvellement = motif?.trim() ? motif.trim() : null
  return { ...contrat }
}