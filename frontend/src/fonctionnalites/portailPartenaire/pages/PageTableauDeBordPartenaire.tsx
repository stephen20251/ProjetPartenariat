import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderKanban,
  Lightbulb,
  Star,
} from 'lucide-react'
import { Link } from 'react-router'
import type { Contrat, Evaluation, Projet, PropositionProjet } from '@/domaine'
import {
  LIBELLES_ETAT_CONTRAT,
  type EtatContrat,
} from '@/domaine'
import { BadgeEtat, type CouleurBadge } from '@/composants/ui/BadgeEtat'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { environnement } from '@/config/environnement'
import { Squelette } from '@/composants/ui/Squelette'
import { formaterDate, joursRestants } from '@/lib/dates'
import { obtenirContrats } from '../api/contrat.api'
import { obtenirEvaluations } from '../api/evaluation.api'
import { obtenirPartenaire } from '../api/partenaire.api'
import { obtenirProjets } from '../api/projet.api'
import { obtenirPropositions } from '../api/proposition.api'

/** Seuil (en jours) à partir duquel un contrat est signalé comme proche de l'expiration (RG3). */
const SEUIL_ALERTE_JOURS = 60

const COULEURS_ETAT_CONTRAT: Record<EtatContrat, CouleurBadge> = {
  ACTIF: 'vert',
  RENOUVELLEMENT_DEMANDE: 'ambre',
  EXPIRE: 'rouge',
  RESILIE: 'gris',
}

/** Tableau de bord du portail partenaire : vue d'ensemble et alertes. */
export default function PageTableauDeBordPartenaire() {
  const [contrats, setContrats] = useState<Contrat[] | null>(null)
  const [projets, setProjets] = useState<Projet[] | null>(null)
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [propositions, setPropositions] = useState<PropositionProjet[]>([])
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    let actif = true
    obtenirPartenaire()
      .then(async (partenaire) => {
        const [c, p, e, pr] = await Promise.all([
          obtenirContrats(partenaire.id),
          obtenirProjets(partenaire.id),
          obtenirEvaluations(partenaire.id),
          environnement.modeMaquette
            ? obtenirPropositions(partenaire.id)
            : Promise.resolve([]),
        ])
        if (!actif) return
        setContrats(c)
        setProjets(p)
        setEvaluations(e)
        setPropositions(pr)
      })
      .catch((cause: unknown) => {
        if (actif) {
          setErreur(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger votre espace. Réessayez plus tard.',
          )
        }
      })
    return () => {
      actif = false
    }
  }, [])

  if ((!contrats || !projets) && erreur) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Tableau de bord</h1>
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      </div>
    )
  }

  if (!contrats || !projets) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Tableau de bord</h1>
          <p className="mt-1 text-sm text-slate-600">
            Vue d'ensemble de votre collaboration avec l'EMIT.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((carte) => (
            <Squelette key={carte} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Squelette className="min-h-64 rounded-2xl" />
          <Squelette className="min-h-64 rounded-2xl" />
        </div>
      </div>
    )
  }

  const contratsActifs = contrats.filter((c) => c.etat === 'ACTIF').length
  const projetsEnCours = projets.filter((p) => p.etat === 'EN_COURS').length
  const projetsAEvaluer = projets.filter(
    (p) => p.etat === 'TERMINE' && !evaluations.some((e) => e.projetId === p.id),
  ).length
  const projetsEnAttente = environnement.modeMaquette
    ? propositions.filter((p) => p.statut === 'EN_ATTENTE').length
    : projets.filter((p) => p.etat === 'EN_ATTENTE').length

  const contratsAlertes = contrats
    .filter((c) => c.etat === 'ACTIF' && joursRestants(c.dateFin) <= SEUIL_ALERTE_JOURS)
    .sort((a, b) => a.dateFin.localeCompare(b.dateFin))

  const projetsEnCoursTries = projets
    .filter((p) => p.etat === 'EN_COURS')
    .sort((a, b) => (b.dateDebut ?? '').localeCompare(a.dateDebut ?? ''))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Vue d'ensemble de votre collaboration avec l'EMIT.
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/espace-partenaire/contrats"
          aria-label={`${contratsActifs} contrats actifs. Consulter les contrats.`}
          className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <CarteStat
            libelle="Contrats actifs"
            valeur={contratsActifs}
            Icone={FileText}
            accent="bg-emerald-50 text-emerald-600"
          />
        </Link>
        <Link
          to="/espace-partenaire/projets"
          aria-label={`${projetsEnCours} projets en cours. Consulter les projets.`}
          className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <CarteStat
            libelle="Projets en cours"
            valeur={projetsEnCours}
            Icone={FolderKanban}
            accent="bg-sky-50 text-sky-600"
          />
        </Link>
        <Link
          to="/espace-partenaire/evaluations"
          aria-label={`${projetsAEvaluer} projet${projetsAEvaluer > 1 ? 's' : ''} à évaluer. Consulter les évaluations.`}
          className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <CarteStat
            libelle="Projets à évaluer"
            valeur={projetsAEvaluer}
            Icone={Star}
            accent="bg-amber-50 text-amber-600"
          />
        </Link>
        <Link
          to={
            environnement.modeMaquette
              ? '/espace-partenaire/propositions'
              : '/espace-partenaire/projets'
          }
          aria-label={`${projetsEnAttente} propositions en attente. Consulter les projets.`}
          className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <CarteStat
            libelle="Propositions en attente"
            valeur={projetsEnAttente}
            Icone={Lightbulb}
            accent="bg-brand-50 text-brand-600"
          />
        </Link>
      </div>

      {/* Alertes d'expiration de contrats (RG3) */}
      <Carte className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <AlertTriangle className="size-5 text-amber-500" aria-hidden="true" />
            Contrats proches de l'expiration
          </h2>
          <Link
            to="/espace-partenaire/contrats"
            className="flex shrink-0 items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Voir les contrats
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {contratsAlertes.length === 0 ? (
          <p className="text-sm text-slate-500">
            Aucun contrat n'expire dans les {SEUIL_ALERTE_JOURS} prochains jours.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {contratsAlertes.map((contrat) => {
              const restant = joursRestants(contrat.dateFin)
              return (
                <li
                  key={contrat.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {contrat.intitule}
                    </p>
                    <p className="text-xs text-slate-500">
                      Expire le {formaterDate(contrat.dateFin)}
                    </p>
                  </div>
                  <span className="flex items-center gap-2">
                    <BadgeEtat couleur={restant <= 30 ? 'rouge' : 'ambre'}>
                      {restant <= 0
                        ? 'Expiré'
                        : `Expire dans ${restant} jour${restant > 1 ? 's' : ''}`}
                    </BadgeEtat>
                    <BadgeEtat couleur={COULEURS_ETAT_CONTRAT[contrat.etat]}>
                      {LIBELLES_ETAT_CONTRAT[contrat.etat]}
                    </BadgeEtat>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </Carte>

      {/* Graphique d'avancement des projets en cours */}
      <Carte className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <FolderKanban className="size-5 text-brand-500" aria-hidden="true" />
            Avancement des projets en cours
          </h2>
          <Link
            to="/espace-partenaire/projets"
            className="flex shrink-0 items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Tous les projets
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <p className="text-sm text-slate-500">
          Progression des tâches terminées pour chaque projet.
        </p>

        {projetsEnCoursTries.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun projet en cours.</p>
        ) : (
          <div className="space-y-4">
            <div
              aria-hidden="true"
              className="flex justify-between text-xs text-slate-400"
            >
              <span>0 %</span>
              <span>50 %</span>
              <span>100 %</span>
            </div>
            <ul className="space-y-5">
              {projetsEnCoursTries.map((projet) => (
                <li key={projet.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-sm font-medium text-slate-900">
                      {projet.titre}
                    </p>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-700">
                      {projet.tauxAvancement} %
                    </span>
                  </div>
                  <div
                    className="relative h-4 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label={`Avancement de ${projet.titre}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={projet.tauxAvancement}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-1/2 z-10 border-l border-white"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 right-0 z-10 border-l border-white"
                    />
                    <div
                      aria-hidden="true"
                      className="h-full rounded-full bg-brand-600 transition-[width]"
                      style={{ width: `${projet.tauxAvancement}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Carte>
    </div>
  )
}