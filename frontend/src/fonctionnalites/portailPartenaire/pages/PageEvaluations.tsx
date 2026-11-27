import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Star } from 'lucide-react'
import type { Evaluation, Projet } from '@/domaine'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Squelette } from '@/composants/ui/Squelette'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { formaterDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { obtenirPartenaire } from '../api/partenaire.api'
import { creerEvaluation, obtenirEvaluations } from '../api/evaluation.api'
import { obtenirProjets } from '../api/projet.api'

/** Dépôt d'une note sur les projets terminés et consultation de l'historique. */
export default function PageEvaluations() {
  const [projets, setProjets] = useState<Projet[] | null>(null)
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [projetId, setProjetId] = useState('')
  const [note, setNote] = useState(0)
  const [commentaire, setCommentaire] = useState('')
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let actif = true
    obtenirPartenaire()
      .then((partenaire) =>
        Promise.all([
          obtenirProjets(partenaire.id),
          obtenirEvaluations(partenaire.id),
        ]),
      )
      .then(([listeProjets, listeEvaluations]) => {
        if (!actif) return
        setProjets(listeProjets)
        setEvaluations(listeEvaluations)
        const evalues = new Set(listeEvaluations.map((evaluation) => evaluation.projetId))
        const aEvaluer = listeProjets.find(
          (projet) => projet.etat === 'TERMINE' && !evalues.has(projet.id),
        )
        setProjetId(aEvaluer?.id ?? '')
      })
      .catch((cause: unknown) => {
        if (actif) {
          setErreur(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger les évaluations. Réessayez plus tard.',
          )
        }
      })
      .finally(() => {
        if (actif) setChargement(false)
      })
    return () => {
      actif = false
    }
  }, [])

  const projetsAEvaluer = useMemo(() => {
    const evalues = new Set(evaluations.map((evaluation) => evaluation.projetId))
    return (projets ?? []).filter(
      (projet) => projet.etat === 'TERMINE' && !evalues.has(projet.id),
    )
  }, [evaluations, projets])
  const projetSelectionne = projetsAEvaluer.find((projet) => projet.id === projetId)
  const projetsParId = new Map((projets ?? []).map((projet) => [projet.id, projet]))

  async function soumettreEvaluation(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault()
    if (!projetSelectionne) return
    setEnvoi(true)
    setErreur(null)
    setMessage(null)
    try {
      const evaluation = await creerEvaluation(
        projetSelectionne.partenaireId,
        projetSelectionne.id,
        note,
        commentaire,
      )
      setEvaluations((liste) => [...liste, evaluation])
      const suivant = projetsAEvaluer.find((projet) => projet.id !== projetSelectionne.id)
      setProjetId(suivant?.id ?? '')
      setNote(0)
      setCommentaire('')
      setMessage('Votre évaluation a bien été enregistrée.')
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'L’évaluation n’a pas pu être enregistrée. Réessayez.',
      )
    } finally {
      setEnvoi(false)
    }
  }

  if (chargement) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Évaluations</h1>
          <p className="mt-1 text-sm text-slate-600">
            Partagez votre retour sur les projets terminés.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Squelette className="min-h-72 rounded-2xl" />
          <Squelette className="min-h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Évaluations</h1>
        <p className="mt-1 text-sm text-slate-600">
          Partagez votre retour sur les projets terminés.
        </p>
      </header>

      {message && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {message}
        </p>
      )}
      {erreur && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      )}

      {projetSelectionne ? (
        <Carte>
          <h2 className="text-lg font-semibold text-slate-900">
            Évaluer : {projetSelectionne.titre}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Seuls les projets terminés peuvent être évalués.
          </p>
          {projetsAEvaluer.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {projetsAEvaluer.map((projet) => (
                <Bouton
                  key={projet.id}
                  type="button"
                  variante={projet.id === projetId ? 'primaire' : 'secondaire'}
                  taille="petit"
                  onClick={() => {
                    setProjetId(projet.id)
                    setErreur(null)
                  }}
                  aria-pressed={projet.id === projetId}
                  className="!rounded-full"
                >
                  {projet.titre}
                </Bouton>
              ))}
            </div>
          )}
          <form onSubmit={soumettreEvaluation} className="mt-5 space-y-4">
            <fieldset>
              <legend className="text-sm font-medium text-slate-700">Votre note</legend>
              <div className="mt-2 flex gap-1" role="group" aria-label="Note sur 5">
                {[1, 2, 3, 4, 5].map((valeur) => (
                  <Bouton
                    key={valeur}
                    type="button"
                    variante="personnalisee"
                    taille="petit"
                    onClick={() => setNote(valeur)}
                    aria-label={`${valeur} sur 5`}
                    aria-pressed={note === valeur}
                    className="!min-h-0 !rounded-md !p-1"
                  >
                    <Star
                      className={cn(
                        'size-7',
                        valeur <= note
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300',
                      )}
                      aria-hidden="true"
                    />
                  </Bouton>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="commentaire" className="text-sm font-medium text-slate-700">
                Votre commentaire
              </label>
              <ZoneDeTexte
                id="commentaire"
                className="mt-2 min-h-28"
                value={commentaire}
                onChange={(event) => setCommentaire(event.target.value)}
                placeholder="Décrivez votre expérience de collaboration…"
                required
              />
            </div>
            <Bouton
              type="submit"
              chargement={envoi}
              disabled={note === 0 || commentaire.trim().length === 0}
            >
              Envoyer mon évaluation
            </Bouton>
          </form>
        </Carte>
      ) : (
        <Carte>
          <p className="text-sm text-slate-600">
            Aucun projet terminé n’attend d’évaluation pour le moment.
          </p>
        </Carte>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Historique des évaluations</h2>
        {evaluations.length === 0 ? (
          <Carte>
            <p className="text-sm text-slate-600">Vous n’avez pas encore laissé d’évaluation.</p>
          </Carte>
        ) : (
          [...evaluations]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((evaluation) => (
              <Carte key={evaluation.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {projetsParId.get(evaluation.projetId)?.titre ?? 'Projet'}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Évalué le {formaterDate(evaluation.date)}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-medium text-slate-700" aria-label={`Note ${evaluation.note} sur 5`}>
                    <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {evaluation.note}/5
                  </span>
                </div>
                <p className="text-sm leading-6 text-slate-600">{evaluation.commentaire}</p>
              </Carte>
            ))
        )}
      </section>
    </div>
  )
}
