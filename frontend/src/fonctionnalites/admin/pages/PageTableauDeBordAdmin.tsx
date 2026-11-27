import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileCheck2,
  RefreshCw,
} from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { IndicateurChargement } from '@/composants/ui/IndicateurChargement'
import { Tableau } from '@/composants/ui/Tableau'
import {
  obtenirIndicateursAdmin,
  obtenirProjetsParPartenaire,
} from '../api/admin.api'
import type { IndicateursAdmin, ProjetPartenaireAdmin } from '../types'

function formaterNombre(valeur: number): string {
  return new Intl.NumberFormat('fr-FR').format(valeur)
}

export default function PageTableauDeBordAdmin() {
  const [indicateurs, setIndicateurs] = useState<IndicateursAdmin | null>(null)
  const [partenaires, setPartenaires] = useState<ProjetPartenaireAdmin[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  async function charger() {
    try {
      const [resume, suivi] = await Promise.all([
        obtenirIndicateursAdmin(),
        obtenirProjetsParPartenaire(),
      ])
      setIndicateurs(resume)
      setPartenaires(suivi)
      setErreur(null)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    let actif = true
    Promise.all([obtenirIndicateursAdmin(), obtenirProjetsParPartenaire()])
      .then(([resume, suivi]) => {
        if (!actif) return
        setIndicateurs(resume)
        setPartenaires(suivi)
      })
      .catch((cause: unknown) => {
        if (actif) setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.')
      })
      .finally(() => {
        if (actif) setChargement(false)
      })
    return () => { actif = false }
  }, [])

  if (chargement && !indicateurs) {
    return <IndicateurChargement texte="Chargement du tableau de bord…" className="py-20" />
  }

  if (erreur && !indicateurs) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6" role="alert">
        <h1 className="font-semibold text-red-900">Le tableau de bord est indisponible</h1>
        <p className="mt-2 text-sm text-red-800">{erreur}</p>
        <Bouton className="mt-4" variante="secondaire" onClick={() => { setChargement(true); void charger() }}>
          Réessayer
        </Bouton>
      </section>
    )
  }

  if (!indicateurs) return null

  const colonnes = [
    {
      libelle: 'Partenaire',
      rendu: (partenaire: ProjetPartenaireAdmin) => (
        <span className="font-medium text-slate-900">{partenaire.nomPartenaire}</span>
      ),
    },
    {
      libelle: 'Statut',
      rendu: (partenaire: ProjetPartenaireAdmin) => (
        <BadgeEtat couleur={partenaire.statutPartenaire === 'ACTIF' ? 'vert' : 'gris'}>
          {partenaire.statutPartenaire === 'ACTIF' ? 'Actif' : 'Inactif'}
        </BadgeEtat>
      ),
    },
    { libelle: 'Projets', rendu: (partenaire: ProjetPartenaireAdmin) => partenaire.nombreProjets },
    {
      libelle: 'Avancement moyen',
      rendu: (partenaire: ProjetPartenaireAdmin) => `${partenaire.avancementMoyen}%`,
    },
    {
      libelle: 'Note moyenne',
      rendu: (partenaire: ProjetPartenaireAdmin) => partenaire.noteMoyenne?.toFixed(1) ?? '—',
    },
  ] as const

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
         
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Pilotage Admin</h1>
          <p className="mt-1 text-sm text-slate-500">Vue d’ensemble des partenariats et activités.</p>
        </div>
        <Bouton variante="secondaire" chargement={chargement} onClick={() => { setChargement(true); void charger() }}>
          <RefreshCw className="size-4" aria-hidden="true" /> Actualiser
        </Bouton>
      </div>

      {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}

      <section aria-label="Indicateurs clés" className="grid gap-2 sm:grid-cols-3">
        <CarteStat libelle="Partenaires actifs" valeur={indicateurs.partenairesActifs} Icone={BriefcaseBusiness} />
        <CarteStat libelle="Projets en cours" valeur={indicateurs.projetsParStatut.EN_COURS} Icone={Activity} accent="bg-sky-50 text-sky-600" />
        <CarteStat libelle="Alertes non traitées" valeur={indicateurs.alertesNonTraitees} Icone={AlertTriangle} accent="bg-red-50 text-red-600" />
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <Carte className="p-4">
          <h2 className="text-base font-semibold text-slate-900">Projets par statut</h2>
          <div className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2">
            {([
              ['En attente', indicateurs.projetsParStatut.EN_ATTENTE, 'bg-amber-500'],
              ['En cours', indicateurs.projetsParStatut.EN_COURS, 'bg-sky-500'],
              ['Terminés', indicateurs.projetsParStatut.TERMINE, 'bg-emerald-500'],
              ['Rejetés', indicateurs.projetsParStatut.REJETE, 'bg-slate-400'],
            ] as const).map(([libelle, valeur, couleur]) => (
              <div key={libelle} className="min-w-0">
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="text-slate-600">{libelle}</span>
                  <span className="font-medium text-slate-900">{formaterNombre(valeur)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${libelle}: ${valeur} projets`} aria-valuenow={valeur} aria-valuemin={0} aria-valuemax={indicateurs.totalProjets}>
                  <div className={`h-full rounded-full ${couleur}`} style={{ width: `${indicateurs.totalProjets ? (valeur / indicateurs.totalProjets) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500">Avancement moyen des projets en cours : <strong className="text-slate-800">{indicateurs.avancementMoyenProjetsEnCours}%</strong></p>
        </Carte>

        <Carte className="p-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Conventions</h2>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ['🟢', indicateurs.contratsParStatut.ACTIF, 'Conventions Actives'],
                ['🟡', indicateurs.contratsParStatut.RENOUVELLEMENT_DEMANDE, 'Renouvellements demandés'],
                ['🟠', indicateurs.contratsParStatut.EXPIRE, 'Conventions Expirées'],
                ['🔴', indicateurs.contratsParStatut.RESILIE, 'Conventions Résiliées'],
              ] as const).map(([emoji, total, libelle]) => (
                <div key={libelle} className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-sm">
                  <span aria-hidden="true">{emoji}</span>
                  <span className="font-semibold text-slate-900">{formaterNombre(total)}</span>
                  <span className="min-w-0 text-slate-600">{libelle}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-sm font-semibold text-slate-900">Tâches</h3>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([
                ['À faire', indicateurs.tachesParStatut.A_FAIRE, 'bg-slate-50 text-slate-700', Clock3],
                ['En cours', indicateurs.tachesParStatut.EN_COURS, 'bg-sky-50 text-sky-700', Activity],
                ['Terminées', indicateurs.tachesParStatut.TERMINE, 'bg-emerald-50 text-emerald-700', CheckCircle2],
              ] as const).map(([libelle, total, couleur, Icone]) => (
                <div key={libelle} className={`min-w-0 rounded-lg p-2 ${couleur}`}>
                  <div className="flex items-center gap-1.5 text-xs">
                    <Icone className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{libelle}</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold leading-5">{formaterNombre(total)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-violet-50 px-2.5 py-2 text-xs text-violet-800">
            <FileCheck2 className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {formaterNombre(indicateurs.etudiantsAvecCV)} / {formaterNombre(indicateurs.totalEtudiants)} CV déposé
              {indicateurs.etudiantsAvecCV === 1 ? '' : 's'} (
              {indicateurs.totalEtudiants
                ? Math.round((indicateurs.etudiantsAvecCV / indicateurs.totalEtudiants) * 100)
                : 0}%)
            </span>
          </div>
        </Carte>
      </div>

      <section className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">Activité par partenaire</h2>
          <p className="text-sm text-slate-500">Projets, avancement et évaluations disponibles.</p>
        </div>
        <Tableau donnees={partenaires} colonnes={colonnes} cle={(partenaire) => String(partenaire.idPartenaire)} vide="Aucun partenaire à afficher." />
      </section>
    </div>
  )
}
