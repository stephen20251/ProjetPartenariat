import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ArrowLeft, CheckCircle2, Lightbulb, Pencil, Plus, Search, Send, X } from 'lucide-react'
import type { Competence, PropositionProjet, TypeProposition } from '@/domaine'
import {
  LIBELLES_STATUT_PROPOSITION,
  LIBELLES_TYPE_PROPOSITION,
} from '@/domaine'
import { BadgeEtat, type CouleurBadge } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Etiquette } from '@/composants/ui/Etiquette'
import { Squelette } from '@/composants/ui/Squelette'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { environnement } from '@/config/environnement'
import { formaterDate } from '@/lib/dates'
import {
  creerProposition,
  modifierProposition,
  obtenirPropositions,
} from '../api/proposition.api'
import { obtenirCompetences } from '../api/competence.api'
import { obtenirPartenaire } from '../api/partenaire.api'

const COULEURS_STATUT: Record<PropositionProjet['statut'], CouleurBadge> = {
  EN_ATTENTE: 'bleu',
  VALIDEE: 'vert',
  REFUSEE: 'rouge',
}

const TYPES_PROPOSITION: { valeur: TypeProposition; libelle: string }[] = [
  { valeur: 'PROJET', libelle: 'Projet' },
  { valeur: 'STAGE', libelle: 'Stage' },
  { valeur: 'ALTERNANCE', libelle: 'Alternance' },
]

/** Soumission et suivi des propositions de projet, stage et alternance. */
export default function PagePropositions() {
  const location = useLocation()
  const navigate = useNavigate()
  const { propositionId } = useParams<{ propositionId: string }>()
  const isCreation = location.pathname.endsWith('/nouvelle')
  const isEdition = Boolean(propositionId)
  const isFormulaire = isCreation || isEdition
  const [propositions, setPropositions] = useState<PropositionProjet[] | null>(null)
  const [competencesDisponibles, setCompetencesDisponibles] = useState<Competence[]>([])
  const [partenaireId, setPartenaireId] = useState<string | null>(null)
  const [titre, setTitre] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<TypeProposition>('ALTERNANCE')
  const [competences, setCompetences] = useState('')
  const [rechercheCompetence, setRechercheCompetence] = useState('')
  const [competencesSelectionnees, setCompetencesSelectionnees] = useState<string[]>([])
  const [envoi, setEnvoi] = useState(false)
  const [chargementFormulaire, setChargementFormulaire] = useState(isEdition)
  const [erreur, setErreur] = useState<string | null>(null)
  const competencesFiltrees = competencesDisponibles.filter((competence) =>
    competence.nom.toLocaleLowerCase('fr').includes(rechercheCompetence.trim().toLocaleLowerCase('fr')),
  )
  const competencesRestantes = competencesFiltrees.filter(
    (competence) => !competencesSelectionnees.includes(competence.id),
  )

  useEffect(() => {
    let actif = true
    obtenirPartenaire()
      .then(async (partenaire) => {
        const [liste, referentiel] = await Promise.all([
          obtenirPropositions(partenaire.id),
          isFormulaire ? obtenirCompetences() : Promise.resolve([]),
        ])
        if (!actif) return
        if (isEdition) {
          const proposition = liste.find((element) => element.id === propositionId)
          if (!proposition) {
            throw new Error('Proposition introuvable.')
          }
          if (proposition.statut !== 'EN_ATTENTE') {
            throw new Error('Seules les propositions en attente peuvent être modifiées.')
          }
          setTitre(proposition.titre)
          setDescription(proposition.description)
          setType(proposition.type)
          if (environnement.modeMaquette) {
            setCompetences((proposition.competencesSouhaitees ?? []).join(', '))
          } else {
            const noms = new Set(proposition.competencesSouhaitees ?? [])
            setCompetencesSelectionnees(
              referentiel
                .filter((competence) => noms.has(competence.nom))
                .map((competence) => competence.id),
            )
          }
          setChargementFormulaire(false)
        }
        setPartenaireId(partenaire.id)
        setPropositions(liste)
        setCompetencesDisponibles(referentiel)
      })
      .catch((cause: unknown) => {
        if (actif) {
          setChargementFormulaire(false)
          setErreur(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger vos propositions. Réessayez plus tard.',
          )
        }
      })
    return () => {
      actif = false
    }
  }, [isEdition, isFormulaire, propositionId])

  async function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!partenaireId) return
    setEnvoi(true)
    setErreur(null)
    try {
      const competencesSouhaitees = environnement.modeMaquette
        ? competences
            .split(',')
            .map((nom) => nom.trim())
            .filter(Boolean)
            .map((nom) => ({ nom }))
        : competencesDisponibles
            .filter((competence) =>
              competencesSelectionnees.includes(competence.id),
            )
            .map((competence) => ({
              id: competence.id,
              nom: competence.nom,
            }))

      const donnees = {
        titre,
        description,
        type,
        competencesSouhaitees,
      }
      if (isEdition && propositionId) {
        await modifierProposition(propositionId, donnees)
      } else {
        await creerProposition(partenaireId, donnees)
      }
      navigate('/espace-partenaire/propositions', {
        state: {
          message: isEdition
            ? 'Votre proposition a été modifiée.'
            : 'Votre proposition a été transmise à l’administration.',
        },
      })
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : isEdition
            ? 'Les modifications n’ont pas pu être enregistrées. Réessayez.'
            : 'La proposition n’a pas pu être envoyée. Réessayez.',
      )
    } finally {
      setEnvoi(false)
    }
  }

  const messageNavigation = location.state as { message?: string } | null

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {isFormulaire && (
            <Link
              to="/espace-partenaire/propositions"
              className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-brand-700"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Retour aux propositions
            </Link>
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {isEdition ? 'Modifier la proposition' : isCreation ? 'Nouvelle proposition' : 'Mes propositions'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isFormulaire
              ? isEdition
                ? 'Mettez à jour les informations de votre proposition en attente.'
                : 'Présentez un projet, un stage ou une alternance à l’EMIT.'
              : 'Retrouvez vos propositions et suivez leur traitement.'}
          </p>
        </div>
        {!isFormulaire && (
          <Link
            to="/espace-partenaire/propositions/nouvelle"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <Plus className="size-4" aria-hidden="true" />
            Nouvelle proposition
          </Link>
        )}
      </header>

      {messageNavigation?.message && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {messageNavigation.message}
        </p>
      )}
      {erreur && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      )}

      <div className={isFormulaire ? '' : 'space-y-3'}>
        {isFormulaire ? chargementFormulaire ? (
          <div className="space-y-4" aria-label="Chargement du formulaire">
            <Squelette className="h-20 rounded-2xl" />
            <Squelette className="h-96 rounded-2xl" />
          </div>
        ) : (
        <Carte className="overflow-hidden border-slate-200/80 p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-3.5">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <Lightbulb className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold tracking-tight text-slate-900">
                {isEdition ? 'Modifier la proposition' : 'Nouvelle proposition'}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Proposez un projet, un stage ou une alternance à l’EMIT.
              </p>
            </div>
          </div>
          <form onSubmit={soumettre} className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="space-y-5">
            <div>
              <Etiquette htmlFor="type-proposition">Type de proposition</Etiquette>
              <select
                id="type-proposition"
                value={type}
                onChange={(event) => {
                  const valeur = TYPES_PROPOSITION.find(
                    (option) => option.valeur === event.target.value,
                  )
                  if (valeur) setType(valeur.valeur)
                }}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 transition-colors focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              >
                {TYPES_PROPOSITION.map((option) => (
                  <option key={option.valeur} value={option.valeur}>
                    {option.libelle}
                  </option>
                ))}
              </select>
            </div>
            {environnement.modeMaquette ? (
              <div>
                <Etiquette htmlFor="competences-proposition">Compétences souhaitées</Etiquette>
                <Champ
                  id="competences-proposition"
                  className="mt-1.5"
                  value={competences}
                  onChange={(event) => setCompetences(event.target.value)}
                  placeholder="React, Java, analyse de données"
                />
                <p className="mt-1 text-xs text-slate-500">Séparez les compétences par des virgules.</p>
              </div>
            ) : competencesDisponibles.length > 0 ? (
              <fieldset>
                <legend className="text-sm font-medium text-slate-800">
                  Compétences requises
                </legend>
                <p className="mt-1 text-xs text-slate-500">
                  Recherchez et sélectionnez les compétences pertinentes.
                </p>
                <div className="relative mt-2.5">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Champ
                    id="competences-proposition"
                    type="search"
                    className="min-h-11 rounded-xl border-slate-200 bg-slate-50/60 pl-10 transition-colors focus:bg-white"
                    value={rechercheCompetence}
                    onChange={(event) => setRechercheCompetence(event.target.value)}
                    placeholder="Rechercher une compétence…"
                    autoComplete="off"
                    aria-label="Rechercher une compétence"
                  />
                </div>
                {competencesSelectionnees.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2" aria-label="Compétences sélectionnées">
                    {competencesDisponibles
                      .filter((competence) => competencesSelectionnees.includes(competence.id))
                      .map((competence) => (
                        <span
                          key={competence.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800"
                        >
                          {competence.nom}
                          <button
                            type="button"
                            onClick={() =>
                              setCompetencesSelectionnees((selection) =>
                                selection.filter((id) => id !== competence.id),
                              )
                            }
                            className="rounded-full p-0.5 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-brand-500"
                            aria-label={`Retirer ${competence.nom}`}
                          >
                            <X className="size-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                  </div>
                )}
                <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
                  {competencesRestantes.length > 0 ? (
                    competencesRestantes.map((competence) => (
                      <button
                        key={competence.id}
                        type="button"
                        onClick={() =>
                          setCompetencesSelectionnees((selection) => [...selection, competence.id])
                        }
                        className="flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-brand-800 focus-visible:bg-slate-50 focus-visible:outline-none"
                      >
                        {competence.nom}
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-3 text-sm text-slate-500">
                      {competencesFiltrees.length > 0
                        ? 'Les compétences trouvées sont déjà sélectionnées.'
                        : rechercheCompetence.trim()
                          ? 'Aucune compétence trouvée pour cette recherche.'
                          : 'Toutes les compétences sont sélectionnées.'}
                    </p>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  {competencesSelectionnees.length} compétence
                  {competencesSelectionnees.length === 1 ? '' : 's'} sélectionnée
                  {competencesSelectionnees.length === 1 ? '' : 's'}
                </p>
              </fieldset>
            ) : (
              <p className="text-sm text-slate-500">
                Aucune compétence n’est actuellement définie dans le référentiel.
              </p>
            )}
            </div>
            <div className="space-y-5">
              <div>
                <Etiquette htmlFor="titre-proposition">Titre</Etiquette>
                <Champ
                  id="titre-proposition"
                  className="mt-1.5 min-h-11 rounded-xl border-slate-200 bg-slate-50/60 transition-colors focus:bg-white"
                  value={titre}
                  onChange={(event) => setTitre(event.target.value)}
                  placeholder="Ex. Application de suivi de stock"
                  required
                  maxLength={160}
                />
              </div>
              <div>
                <Etiquette htmlFor="description-proposition">Description</Etiquette>
                <ZoneDeTexte
                  id="description-proposition"
                  className="mt-1.5 min-h-64 rounded-xl border-slate-200 bg-slate-50/60 transition-colors focus:bg-white"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Décrivez le besoin, les objectifs et le contexte…"
                  required
                />
              </div>
            </div>
            <Bouton
              type="submit"
              chargement={envoi}
              disabled={!partenaireId || !titre.trim() || !description.trim()}
              className="min-h-11 w-full justify-center rounded-xl shadow-sm transition-all hover:shadow-md lg:col-span-2 lg:w-fit lg:justify-self-end"
            >
              {isEdition ? (
                <Pencil className="size-4" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              {isEdition ? 'Enregistrer les modifications' : 'Envoyer la proposition'}
            </Bouton>
          </form>
        </Carte>
        ) : (
        <section className="space-y-3">
          {!propositions && !erreur ? (
            <div className="space-y-3" aria-label="Chargement des propositions">
              {[0, 1].map((ligne) => (
                <Squelette key={ligne} className="h-36 rounded-2xl" />
              ))}
            </div>
          ) : propositions?.length === 0 ? (
            <Carte>
              <p className="text-sm text-slate-600">Vous n’avez pas encore soumis de proposition.</p>
            </Carte>
          ) : (
            propositions?.map((proposition) => (
              <Carte key={proposition.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {LIBELLES_TYPE_PROPOSITION[proposition.type]}
                      {proposition.dateSoumission &&
                        ` · Soumise le ${formaterDate(proposition.dateSoumission)}`}
                    </p>
                    <h3 className="mt-1 font-semibold text-slate-900">{proposition.titre}</h3>
                  </div>
                  <BadgeEtat couleur={COULEURS_STATUT[proposition.statut]}>
                    {LIBELLES_STATUT_PROPOSITION[proposition.statut]}
                  </BadgeEtat>
                </div>
                <p className="text-sm leading-6 text-slate-600">{proposition.description}</p>
                {proposition.competencesSouhaitees?.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {proposition.competencesSouhaitees.map((competence) => (
                      <span key={competence} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                        {competence}
                      </span>
                    ))}
                  </div>
                ) : null}
                {proposition.statut === 'REFUSEE' && proposition.motifRefus && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    Motif : {proposition.motifRefus}
                  </p>
                )}
                {proposition.statut === 'EN_ATTENTE' && (
                  <div className="flex justify-end border-t border-slate-100 pt-3">
                    <Link
                      to={`/espace-partenaire/propositions/${encodeURIComponent(proposition.id)}/modifier`}
                      className="inline-flex min-h-9 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      Modifier
                    </Link>
                  </div>
                )}
              </Carte>
            ))
          )}
        </section>
        )}
      </div>
    </div>
  )
}
