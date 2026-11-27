import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, CalendarDays, ListChecks } from 'lucide-react'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Squelette } from '@/composants/ui/Squelette'
import { formaterDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { etudiantApi, messageErreur } from '../api/etudiant.api'
import { Bandeau, EnTetePage, EtatVide } from '../composants/Elements'
import type { StatutTache, Tache } from '../types'
import { LIBELLES_STATUT_TACHE } from '../types'

/** RG5 : une tâche a obligatoirement l'un de ces trois statuts. */
const COLONNES: StatutTache[] = ['A_FAIRE', 'EN_COURS', 'TERMINE']

const ACCENTS: Record<StatutTache, string> = {
  A_FAIRE: 'bg-slate-400',
  EN_COURS: 'bg-sky-500',
  TERMINE: 'bg-emerald-500',
}

export default function PageTaches() {
  const [taches, setTaches] = useState<Tache[] | null>(null)
  const [enCours, setEnCours] = useState<number | null>(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true
    etudiantApi
      .getMesTaches()
      .then((t) => actif && setTaches(t))
      .catch((cause) => {
        if (!actif) return
        setTaches([])
        setErreur(messageErreur(cause, 'Impossible de charger vos tâches.'))
      })
    return () => {
      actif = false
    }
  }, [])

  async function deplacer(tache: Tache, statut: StatutTache) {
    setEnCours(tache.id)
    setErreur('')
    try {
      const maj = await etudiantApi.changerStatutTache(tache.id, statut)
      setTaches((liste) => liste?.map((t) => (t.id === maj.id ? maj : t)) ?? null)
    } catch (cause) {
      setErreur(messageErreur(cause, 'Le statut n’a pas pu être modifié.'))
    } finally {
      setEnCours(null)
    }
  }

  const enRetard = taches?.filter((t) => t.enRetard).length ?? 0

  return (
    <div className="space-y-6">
      <EnTetePage
        titre="Mes tâches"
        description="Faites avancer vos tâches : l’avancement du projet est recalculé automatiquement."
      />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}
      {enRetard > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="size-4" aria-hidden="true" />
          {enRetard} tâche(s) ont dépassé leur échéance.
        </div>
      )}

      {taches === null ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => <Squelette key={i} className="h-72 rounded-2xl" />)}
        </div>
      ) : taches.length === 0 ? (
        <EtatVide Icone={ListChecks} titre="Aucune tâche assignée">
          Les tâches vous sont assignées par l’administration une fois que vous faites partie d’une équipe projet.
        </EtatVide>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {COLONNES.map((statut, index) => {
            const colonne = taches.filter((t) => t.statut === statut)
            return (
              <section key={statut} className="rounded-2xl bg-slate-100/70 p-3" aria-label={LIBELLES_STATUT_TACHE[statut]}>
                <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
                  <span className={cn('size-2 rounded-full', ACCENTS[statut])} aria-hidden="true" />
                  {LIBELLES_STATUT_TACHE[statut]}
                  <span className="ml-auto rounded-full bg-white px-2 text-xs text-slate-500">{colonne.length}</span>
                </h2>
                <div className="space-y-3">
                  {colonne.length === 0 && <p className="px-1 py-4 text-center text-xs text-slate-400">Aucune tâche</p>}
                  {colonne.map((t) => {
                    const precedent = COLONNES[index - 1]
                    const suivant = COLONNES[index + 1]
                    return (
                      <Carte key={t.id} className={cn('p-4', t.enRetard && 'border-red-200')}>
                        <p className="font-medium text-slate-900">{t.titre}</p>
                        <p className="text-xs text-slate-500">{t.titreProjet}</p>
                        {t.description && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{t.description}</p>}
                        <p
                          className={cn(
                            'mt-3 flex items-center gap-1.5 text-xs',
                            t.enRetard ? 'font-medium text-red-600' : 'text-slate-500',
                          )}
                        >
                          <CalendarDays className="size-3.5" aria-hidden="true" />
                          {t.dateEcheance ? `Échéance : ${formaterDate(t.dateEcheance)}` : 'Sans échéance'}
                          {t.enRetard && ' · en retard'}
                        </p>
                        <div className="mt-3 flex gap-2">
                          {precedent && (
                            <Bouton
                              variante="fantome"
                              taille="petit"
                              disabled={enCours !== null}
                              onClick={() => void deplacer(t, precedent)}
                              aria-label={`Repasser « ${t.titre} » en ${LIBELLES_STATUT_TACHE[precedent]}`}
                            >
                              <ArrowLeft className="size-4" aria-hidden="true" />
                            </Bouton>
                          )}
                          {suivant && (
                            <Bouton
                              variante="secondaire"
                              taille="petit"
                              className="ml-auto"
                              chargement={enCours === t.id}
                              disabled={enCours !== null}
                              onClick={() => void deplacer(t, suivant)}
                            >
                              {suivant === 'EN_COURS' ? 'Démarrer' : 'Terminer'}
                              <ArrowRight className="size-4" aria-hidden="true" />
                            </Bouton>
                          )}
                        </div>
                      </Carte>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
