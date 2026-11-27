import type { Evaluation } from '@/domaine'
import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import { etatMaquette } from './etat-maquette'

interface EvaluationApi {
  id: number
  idProjet: number
  idPartenaire: number
  note: number
  commentaire: string | null
  date: string
}

function convertirEvaluation(evaluation: EvaluationApi): Evaluation {
  return {
    id: String(evaluation.id),
    projetId: String(evaluation.idProjet),
    partenaireId: String(evaluation.idPartenaire),
    note: evaluation.note,
    commentaire: evaluation.commentaire ?? '',
    date: evaluation.date,
  }
}

/**
 * Liste les évaluations laissées par un partenaire.
 */
export async function obtenirEvaluations(
  partenaireId: string,
): Promise<Evaluation[]> {
  if (!environnement.modeMaquette) {
    const evaluations = await appelerApi<EvaluationApi[]>(
      `/evaluations/partenaire/${encodeURIComponent(partenaireId)}`,
    )
    return evaluations.map(convertirEvaluation)
  }

  return etatMaquette.evaluations
    .filter((evaluation: Evaluation) => evaluation.partenaireId === partenaireId)
    .map((evaluation: Evaluation) => ({ ...evaluation }))
}

/** Dépose une évaluation après clôture du projet (RG6). */
export async function creerEvaluation(
  partenaireId: string,
  projetId: string,
  note: number,
  commentaire: string,
): Promise<Evaluation> {
  if (!environnement.modeMaquette) {
    const idProjet = Number(projetId)
    if (!Number.isSafeInteger(idProjet) || idProjet <= 0) {
      throw new Error('Identifiant de projet invalide')
    }
    if (!Number.isInteger(note) || note < 1 || note > 5) {
      throw new Error('La note doit être un entier entre 1 et 5')
    }
    if (!commentaire.trim()) {
      throw new Error('Le commentaire est obligatoire')
    }

    const evaluation = await appelerApi<EvaluationApi>('/evaluations', {
      method: 'POST',
      body: JSON.stringify({
        idProjet,
        note,
        commentaire: commentaire.trim(),
      }),
    })
    return convertirEvaluation(evaluation)
  }

  const projet = etatMaquette.projets.find(
    (element) => element.id === projetId && element.partenaireId === partenaireId,
  )
  if (!projet) {
    throw new Error('Projet introuvable')
  }
  if (projet.etat !== 'TERMINE') {
    throw new Error('Un projet doit être terminé avant de pouvoir être évalué')
  }
  if (etatMaquette.evaluations.some((evaluation) => evaluation.projetId === projetId)) {
    throw new Error('Ce projet a déjà été évalué')
  }
  if (!Number.isInteger(note) || note < 1 || note > 5) {
    throw new Error('La note doit être un entier entre 1 et 5')
  }
  if (!commentaire.trim()) {
    throw new Error('Le commentaire est obligatoire')
  }

  const evaluation: Evaluation = {
    id: crypto.randomUUID(),
    projetId,
    partenaireId,
    note,
    commentaire: commentaire.trim(),
    date: new Date().toISOString(),
  }
  etatMaquette.evaluations.push(evaluation)
  return { ...evaluation }
}