import type { Partenaire } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import { etatMaquette } from './etat-maquette'

interface PartenaireApi {
  id: number
  nomEntreprise: string
  secteur: string | null
  telephone: string | null
  contactEmail: string
  adresse: string | null
  description: string | null
  statut: Partenaire['statut']
}

/** Champs éditables par le partenaire sur sa fiche entreprise (D3). */
export type ModificationsPartenaire = Pick<
  Partenaire,
  'nomEntreprise' | 'secteur' | 'telephone' | 'emailContact'
>

function convertirPartenaire(partenaire: PartenaireApi): Partenaire {
  return {
    id: String(partenaire.id),
    nomEntreprise: partenaire.nomEntreprise,
    secteur: partenaire.secteur ?? '',
    telephone: partenaire.telephone ?? '',
    emailContact: partenaire.contactEmail,
    adresse: partenaire.adresse,
    description: partenaire.description,
    statut: partenaire.statut,
  }
}

/**
 * Récupère la fiche entreprise d'un partenaire.
 */
export async function obtenirPartenaire(partenaireId?: string): Promise<Partenaire> {
  if (!environnement.modeMaquette) {
    const chemin = partenaireId
      ? `/partenaires/${encodeURIComponent(partenaireId)}`
      : '/partenaires/me'
    const partenaire = await appelerApi<PartenaireApi>(chemin)
    return convertirPartenaire(partenaire)
  }

  const partenaire = etatMaquette.partenaire
  if (partenaireId && partenaire.id !== partenaireId) {
    throw new Error('Partenaire introuvable')
  }
  return { ...partenaire }
}

/**
 * Met à jour la fiche entreprise du partenaire.
 * `id` et `statut` ne sont pas modifiables (statut calculé — RG2).
 */
export async function mettreAJourPartenaire(
  partenaireId: string,
  modifications: ModificationsPartenaire,
  adresse?: string | null,
  description?: string | null,
): Promise<Partenaire> {
  if (!environnement.modeMaquette) {
    const partenaire = await appelerApi<PartenaireApi>(
      `/partenaires/${encodeURIComponent(partenaireId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          nomEntreprise: modifications.nomEntreprise.trim(),
          secteur: modifications.secteur.trim() || null,
          telephone: modifications.telephone.trim() || null,
          contactEmail: modifications.emailContact.trim().toLowerCase(),
          adresse: adresse ?? null,
          description: description ?? null,
          motDePasse: null,
        }),
      },
    )
    return convertirPartenaire(partenaire)
  }

  if (etatMaquette.partenaire.id !== partenaireId) {
    throw new Error('Partenaire introuvable')
  }
  Object.assign(etatMaquette.partenaire, modifications)
  return { ...etatMaquette.partenaire }
}