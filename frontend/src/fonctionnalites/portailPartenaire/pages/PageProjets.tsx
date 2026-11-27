import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, FolderKanban } from 'lucide-react'
import type { EtatProjet, Projet } from '@/domaine'
import { LIBELLES_ETAT_PROJET } from '@/domaine'
import { BadgeEtat, type CouleurBadge } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Squelette } from '@/composants/ui/Squelette'
import { formaterDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { obtenirProjets } from '../api/projet.api'
import { obtenirPartenaire } from '../api/partenaire.api'
import { SUIVI_MAQUETTE_PROJETS } from '../api/donnees-maquette'

type FiltreProjet = 'TOUS' | EtatProjet

const FILTRES: { valeur: FiltreProjet; libelle: string }[] = [
  { valeur: 'TOUS', libelle: 'Tous' },
  { valeur: 'EN_ATTENTE', libelle: 'En attente' },
  { valeur: 'EN_COURS', libelle: 'En cours' },
  { valeur: 'TERMINE', libelle: 'Terminés' },
  { valeur: 'REJETE', libelle: 'Rejetés' },
]

const COULEURS_ETAT: Record<EtatProjet, CouleurBadge> = {
  EN_ATTENTE: 'ambre',
  EN_COURS: 'bleu',
  TERMINE: 'vert',
  REJETE: 'rouge',
}

/** Liste filtrable et détail en lecture seule des projets du partenaire. */
export default function PageProjets() {
  const [projets, setProjets] = useState<Projet[] | null>(null)
  const [selectionId, setSelectionId] = useState<string | null>(null)
  const [filtre, setFiltre] = useState<FiltreProjet>('TOUS')
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    let actif = true
    obtenirPartenaire()
      .then((partenaire) => obtenirProjets(partenaire.id))
      .then((liste) => {
        if (!actif) return
        setProjets(liste)
        setSelectionId(liste[0]?.id ?? null)
      })
      .catch(() => {
        if (actif) setErreur('Impossible de charger vos projets. Réessayez plus tard.')
      })
    return () => {
      actif = false
    }
  }, [])

  const projetsFiltres = useMemo(
    () => (projets ?? []).filter((projet) => filtre === 'TOUS' || projet.etat === filtre),
    [filtre, projets],
  )
  const projetSelectionne =
    projetsFiltres.find((projet) => projet.id === selectionId) ?? projetsFiltres[0] ?? null

  if (!projets && !erreur) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Projets</h1>
          <p className="mt-1 text-sm text-slate-600">
            Suivez l’avancement des projets menés avec l’EMIT.
          </p>
        </header>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4].map((filtre) => (
            <Squelette key={filtre} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
          <div className="space-y-3">
            {[0, 1, 2].map((ligne) => (
              <Squelette key={ligne} className="h-24 rounded-xl" />
            ))}
          </div>
          <Squelette className="min-h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Projets</h1>
        <p className="mt-1 text-sm text-slate-600">
          Suivez l’avancement des projets menés avec l’EMIT.
        </p>
      </header>

      {erreur && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur}
        </p>
      )}

      {!erreur && projets && (
        <>
          <div className="flex flex-wrap gap-2" aria-label="Filtrer les projets">
            {FILTRES.map(({ valeur, libelle }) => (
              <Bouton
                key={valeur}
                type="button"
                variante={filtre === valeur ? 'primaire' : 'secondaire'}
                taille="petit"
                onClick={() => setFiltre(valeur)}
                aria-pressed={filtre === valeur}
                className="!rounded-full"
              >
                {libelle}
              </Bouton>
            ))}
          </div>

          {projets.length === 0 ? (
            <Carte>
              <p className="text-sm text-slate-600">
                Aucun projet n’est encore associé à votre compte.
              </p>
            </Carte>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
              <div className="space-y-3">
                {projetsFiltres.map((projet) => (
                  <Bouton
                    key={projet.id}
                    type="button"
                    variante="personnalisee"
                    taille="moyen"
                    onClick={() => setSelectionId(projet.id)}
                    aria-pressed={projet.id === projetSelectionne?.id}
                    className={cn(
                      '!flex !w-full !justify-start rounded-xl border p-4 text-left transition-colors',
                      projet.id === projetSelectionne?.id
                        ? 'border-brand-300 bg-brand-50/60 ring-1 ring-brand-200 ring-inset'
                        : 'border-slate-200 bg-white hover:bg-slate-50',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-medium text-slate-900">{projet.titre}</span>
                      <BadgeEtat couleur={COULEURS_ETAT[projet.etat]}>
                        {LIBELLES_ETAT_PROJET[projet.etat]}
                      </BadgeEtat>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>{projet.tauxAvancement}% terminé</span>
                      <span>{projet.dateDebut ? formaterDate(projet.dateDebut) : 'Non démarré'}</span>
                    </div>
                    <div
                      className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`Avancement de ${projet.titre}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={projet.tauxAvancement}
                    >
                      <div
                        className="h-full rounded-full bg-brand-500 transition-[width]"
                        style={{ width: `${projet.tauxAvancement}%` }}
                      />
                    </div>
                  </Bouton>
                ))}
                {projetsFiltres.length === 0 && (
                  <Carte>
                    <p className="text-sm text-slate-500">
                      Aucun projet dans cette catégorie.
                    </p>
                  </Carte>
                )}
              </div>

              {projetSelectionne && (
                <Carte className="space-y-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <FolderKanban className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-xl font-semibold text-slate-900">
                        {projetSelectionne.titre}
                      </h2>
                      <div className="mt-2">
                        <BadgeEtat couleur={COULEURS_ETAT[projetSelectionne.etat]}>
                          {LIBELLES_ETAT_PROJET[projetSelectionne.etat]}
                        </BadgeEtat>
                      </div>
                    </div>
                  </div>
                  <p className="leading-7 text-slate-600">{projetSelectionne.description}</p>
                  <div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-slate-700">Avancement</span>
                      <span className="font-semibold text-slate-900">
                        {projetSelectionne.tauxAvancement} %
                      </span>
                    </div>
                    <div
                      className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label="Avancement du projet"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={projetSelectionne.tauxAvancement}
                    >
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${projetSelectionne.tauxAvancement}%` }}
                      />
                    </div>
                  </div>
                  <dl className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Début
                      </dt>
                      <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
                        <CalendarDays className="size-4 text-slate-400" aria-hidden="true" />
                        {formaterDate(projetSelectionne.dateDebut)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Fin prévue
                      </dt>
                      <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
                        <CalendarDays className="size-4 text-slate-400" aria-hidden="true" />
                        {formaterDate(projetSelectionne.dateFin)}
                      </dd>
                    </div>
                  </dl>
                    {SUIVI_MAQUETTE_PROJETS[projetSelectionne.id] && (
                      <div className="grid gap-5 border-t border-slate-100 pt-4 sm:grid-cols-2">
                        <section>
                          <h3 className="text-sm font-semibold text-slate-800">Équipe projet</h3>
                          <ul className="mt-2 space-y-2">
                            {SUIVI_MAQUETTE_PROJETS[projetSelectionne.id].equipe.map((membre) => (
                              <li key={membre} className="text-sm text-slate-600">{membre}</li>
                            ))}
                          </ul>
                        </section>
                        <section>
                          <h3 className="text-sm font-semibold text-slate-800">Tâches</h3>
                          <ul className="mt-2 space-y-2">
                            {SUIVI_MAQUETTE_PROJETS[projetSelectionne.id].taches.map((tache) => (
                              <li key={tache.intitule} className="flex items-start gap-2 text-sm text-slate-600">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    'mt-1.5 size-2 shrink-0 rounded-full',
                                    tache.terminee ? 'bg-emerald-500' : 'bg-amber-400',
                                  )}
                                />
                                <span>
                                  {tache.intitule}
                                  <span className="ml-1 text-xs text-slate-400">
                                    {tache.terminee ? 'Terminée' : 'En cours'}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>
                    )}
                  </Carte>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
