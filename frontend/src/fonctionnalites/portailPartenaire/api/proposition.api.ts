import type { PropositionProjet } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import { etatMaquette } from './etat-maquette'

interface ProjetPropositionApi {
  id: number
  titre: string
  description: string | null
  type: PropositionProjet['type'] | null
  idPartenaire: number
  statut: 'EN_ATTENTE' | 'EN_COURS' | 'TERMINE' | 'REJETE'
  competencesRequises: { id: number; nom: string }[] | null
}

function convertirProjetEnProposition(projet: ProjetPropositionApi): PropositionProjet {
  return {
    id: String(projet.id),
    partenaireId: String(projet.idPartenaire),
    titre: projet.titre,
    description: projet.description ?? '',
    type: projet.type ?? 'PROJET',
    statut:
      projet.statut === 'EN_ATTENTE'
        ? 'EN_ATTENTE'
        : projet.statut === 'REJETE'
          ? 'REFUSEE'
          : 'VALIDEE',
    competencesSouhaitees: (projet.competencesRequises ?? []).map(
      (competence) => competence.nom,
    ),
    dateSoumission: null,
  }
}

/**
 * Liste les propositions soumises par un partenaire.
 * Le backend les expose comme projets associés au partenaire.
 */
export async function obtenirPropositions(
  partenaireId: string,
): Promise<PropositionProjet[]> {
  if (!environnement.modeMaquette) {
    const projets = await appelerApi<ProjetPropositionApi[]>(
      '/partenaires/me/historique',
    )
    return projets.map(convertirProjetEnProposition)
  }

  return etatMaquette.propositions
    .filter((proposition: PropositionProjet) => proposition.partenaireId === partenaireId)
    .map((proposition: PropositionProjet) => ({
      ...proposition,
      competencesSouhaitees: proposition.competencesSouhaitees
        ? [...proposition.competencesSouhaitees]
        : undefined,
    }))
}

/** Soumet une proposition de projet, de stage ou d'alternance. */
export async function creerProposition(
  partenaireId: string,
  donnees: Pick<PropositionProjet, 'titre' | 'description' | 'type'> & {
    competencesSouhaitees: { id?: string; nom: string }[]
  },
): Promise<PropositionProjet> {
  const titre = donnees.titre.trim()
  const description = donnees.description.trim()
  if (!titre || !description) {
    throw new Error('Le titre et la description sont obligatoires')
  }

  if (!environnement.modeMaquette) {
    const competencesRequises = donnees.competencesSouhaitees
      .map((competence) => Number(competence.id))
      .filter((id) => Number.isSafeInteger(id) && id > 0)
    if (competencesRequises.length !== donnees.competencesSouhaitees.length) {
      throw new Error('Une compétence sélectionnée est invalide')
    }

    const projet = await appelerApi<ProjetPropositionApi>('/projets', {
      method: 'POST',
      body: JSON.stringify({
        titre,
        description,
        type: donnees.type,
        competencesRequises,
      }),
    })
    return convertirProjetEnProposition(projet)
  }

  const proposition: PropositionProjet = {
    id: crypto.randomUUID(),
    partenaireId,
    titre,
    description,
    type: donnees.type,
    competencesSouhaitees: donnees.competencesSouhaitees
      .map((competence) => competence.nom.trim())
      .filter(Boolean),
    statut: 'EN_ATTENTE',
    dateSoumission: new Date().toISOString(),
  }
  etatMaquette.propositions.push(proposition)
  return {
    ...proposition,
    competencesSouhaitees: [...(proposition.competencesSouhaitees ?? [])],
  }
}

/** Modifie une proposition encore en attente du partenaire connecté. */
export async function modifierProposition(
  propositionId: string,
  donnees: Pick<PropositionProjet, 'titre' | 'description' | 'type'> & {
    competencesSouhaitees: { id?: string; nom: string }[]
  },
): Promise<PropositionProjet> {
  const titre = donnees.titre.trim()
  const description = donnees.description.trim()
  if (!titre || !description) {
    throw new Error('Le titre et la description sont obligatoires')
  }

  if (!environnement.modeMaquette) {
    const competencesRequises = donnees.competencesSouhaitees
      .map((competence) => Number(competence.id))
      .filter((id) => Number.isSafeInteger(id) && id > 0)
    if (competencesRequises.length !== donnees.competencesSouhaitees.length) {
      throw new Error('Une compétence sélectionnée est invalide')
    }

    const projet = await appelerApi<ProjetPropositionApi>(
      `/projets/${encodeURIComponent(propositionId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          titre,
          description,
          type: donnees.type,
          competencesRequises,
        }),
      },
    )
    return convertirProjetEnProposition(projet)
  }

  const index = etatMaquette.propositions.findIndex(
    (proposition) => proposition.id === propositionId,
  )
  const proposition = etatMaquette.propositions[index]
  if (!proposition || proposition.statut !== 'EN_ATTENTE') {
    throw new Error('Cette proposition ne peut plus être modifiée.')
  }

  const miseAJour: PropositionProjet = {
    ...proposition,
    titre,
    description,
    type: donnees.type,
    competencesSouhaitees: donnees.competencesSouhaitees
      .map((competence) => competence.nom.trim())
      .filter(Boolean),
  }
  etatMaquette.propositions[index] = miseAJour
  return {
    ...miseAJour,
    competencesSouhaitees: [...(miseAJour.competencesSouhaitees ?? [])],
  }
}