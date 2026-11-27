import { useEffect, useState } from 'react'
import { CalendarDays, Users } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Carte } from '@/composants/ui/Carte'
import { Squelette } from '@/composants/ui/Squelette'
import { formaterDate } from '@/lib/dates'
import { etudiantApi, messageErreur } from '../api/etudiant.api'
import { Avatar, Bandeau, BarreProgression, EnTetePage, EtatVide } from '../composants/Elements'
import type { Equipe, EtudiantProfil, Projet, Tache } from '../types'
import { LIBELLES_STATUT_TACHE } from '../types'

interface EquipeDetaillee {
  equipe: Equipe
  projet: Projet | null
  taches: Tache[]
}

export default function PageEquipes() {
  const [equipes, setEquipes] = useState<EquipeDetaillee[] | null>(null)
  const [profil, setProfil] = useState<EtudiantProfil | null>(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true
    async function charger() {
      try {
        const [liste, moi] = await Promise.all([etudiantApi.getMesEquipes(), etudiantApi.getProfil()])
        const details = await Promise.all(
          liste.map(async (equipe) => {
            const [projet, taches] = await Promise.all([
              etudiantApi.getProjet(equipe.idProjet).catch(() => null),
              etudiantApi.getTachesProjet(equipe.idProjet).catch(() => []),
            ])
            return { equipe, projet, taches }
          }),
        )
        if (!actif) return
        setProfil(moi)
        setEquipes(details)
      } catch (cause) {
        if (!actif) return
        setEquipes([])
        setErreur(messageErreur(cause, 'Impossible de charger vos équipes.'))
      }
    }
    void charger()
    return () => {
      actif = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <EnTetePage
        titre="Mes équipes"
        description="Les équipes projet auxquelles l’administration vous a affecté(e)."
      />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      {equipes === null ? (
        <div className="space-y-4">{[0, 1].map((i) => <Squelette key={i} className="h-56 rounded-2xl" />)}</div>
      ) : equipes.length === 0 ? (
        <EtatVide Icone={Users} titre="Vous n’êtes membre d’aucune équipe">
          L’administration constitue les équipes en fonction des compétences déclarées. Complétez votre profil pour être proposé(e).
        </EtatVide>
      ) : (
        <div className="space-y-6">
          {equipes.map(({ equipe, projet, taches }) => {
            const terminees = taches.filter((t) => t.statut === 'TERMINE').length
            return (
              <Carte key={equipe.id} className="p-0">
                <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{equipe.nomEquipe}</h2>
                    <p className="text-sm text-slate-500">
                      Projet : <span className="font-medium text-slate-700">{equipe.titreProjet}</span>
                      {projet && ` · ${projet.nomPartenaire}`}
                    </p>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <CalendarDays className="size-3.5" aria-hidden="true" /> Créée le {formaterDate(equipe.dateCreation)}
                  </p>
                </div>

                <div className="grid gap-6 p-5 lg:grid-cols-2">
                  <section>
                    <h3 className="mb-3 text-sm font-semibold text-slate-700">Membres ({equipe.membres.length})</h3>
                    <ul className="space-y-2">
                      {equipe.membres.map((m) => {
                        const moi = profil?.id === m.idEtudiant
                        return (
                          <li key={m.idEtudiant} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                            <Avatar nom={`${m.prenom} ${m.nom}`} taille="petit" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-slate-900">
                                {m.prenom} {m.nom} {moi && <span className="text-brand-700">(vous)</span>}
                              </p>
                              <p className="truncate text-xs text-slate-500">{m.role || 'Membre'} · {m.numeroMatricule}</p>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </section>

                  <section>
                    <h3 className="mb-3 text-sm font-semibold text-slate-700">
                      Avancement du projet {taches.length > 0 && `(${terminees}/${taches.length} tâches)`}
                    </h3>
                    <BarreProgression valeur={projet?.tauxAvancement ?? 0} />
                    {taches.length === 0 ? (
                      <p className="mt-4 text-sm text-slate-500">Aucune tâche n’a encore été créée pour ce projet.</p>
                    ) : (
                      <ul className="mt-4 divide-y divide-slate-100">
                        {taches.map((t) => (
                          <li key={t.id} className="flex items-center justify-between gap-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm text-slate-800">{t.titre}</p>
                              <p className="truncate text-xs text-slate-500">
                                {t.nomEtudiant ?? 'Non assignée'} · {formaterDate(t.dateEcheance)}
                              </p>
                            </div>
                            <BadgeEtat
                              couleur={t.statut === 'TERMINE' ? 'vert' : t.enRetard ? 'rouge' : t.statut === 'EN_COURS' ? 'bleu' : 'gris'}
                            >
                              {t.enRetard ? 'En retard' : LIBELLES_STATUT_TACHE[t.statut]}
                            </BadgeEtat>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </Carte>
            )
          })}
        </div>
      )}
    </div>
  )
}
