import { useEffect, useState } from 'react'
import {
  ArrowRight,
  CalendarClock,
  FileUp,
  ListChecks,
  Sparkles,
  Tags,
  UserPlus,
  Users,
} from 'lucide-react'
import { Link } from 'react-router'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { Squelette } from '@/composants/ui/Squelette'
import { useAuth } from '@/fonctionnalites/authentification/contexte/AuthContext'
import { formaterDate } from '@/lib/dates'
import { etudiantApi, messageErreur } from '../api/etudiant.api'
import { Bandeau, BadgeScore, EnTetePage } from '../composants/Elements'
import type { Correspondance, Equipe, EtudiantProfil, Tache } from '../types'
import { LIBELLES_STATUT_TACHE, LIBELLES_TYPE } from '../types'

interface Donnees {
  profil: EtudiantProfil | null
  taches: Tache[]
  equipes: Equipe[]
  projets: Correspondance[]
  offres: Correspondance[]
  demandes: number
}

function valeur<T>(resultat: PromiseSettledResult<T>, defaut: T): T {
  return resultat.status === 'fulfilled' ? resultat.value : defaut
}

export default function PageAccueilEtudiant() {
  const { utilisateur } = useAuth()
  const [donnees, setDonnees] = useState<Donnees | null>(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true
    Promise.allSettled([
      etudiantApi.getProfil(),
      etudiantApi.getMesTaches(),
      etudiantApi.getMesEquipes(),
      etudiantApi.getProjetsCompatibles(),
      etudiantApi.getOffresCompatibles(),
      etudiantApi.getDemandesRecues(),
    ]).then((resultats) => {
      if (!actif) return
      const [profil, taches, equipes, projets, offres, demandes] = resultats
      const echec = resultats.find((r) => r.status === 'rejected')
      if (echec && echec.status === 'rejected') {
        setErreur(messageErreur(echec.reason, 'Certaines données sont indisponibles.'))
      }
      setDonnees({
        profil: valeur(profil, null),
        taches: valeur(taches, []),
        equipes: valeur(equipes, []),
        projets: valeur(projets, []),
        offres: valeur(offres, []),
        demandes: valeur(demandes, []).length,
      })
    })
    return () => {
      actif = false
    }
  }, [])

  const prenom = donnees?.profil?.prenom ?? utilisateur?.nom?.split(' ')[0] ?? ''
  const tachesOuvertes = donnees?.taches.filter((t) => t.statut !== 'TERMINE') ?? []
  const recommandations = donnees
    ? [...donnees.projets.map((m) => ({ ...m, origine: 'projet' as const })),
       ...donnees.offres.map((m) => ({ ...m, origine: 'offre' as const }))]
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
    : []

  return (
    <div className="space-y-6">
      <EnTetePage
        titre={prenom ? `Bonjour ${prenom} 👋` : 'Tableau de bord'}
        description="Votre activité : recommandations, équipes, tâches et réseau."
      />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      {donnees?.profil && !donnees.profil.cvDepose && (
        <Carte className="flex flex-col gap-4 border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700">
            <FileUp className="size-5" aria-hidden="true" />
          </span>
          <div className="flex-1">
            <p className="font-medium text-slate-900">Déposez votre CV pour activer le matching</p>
            <p className="text-sm text-slate-600">
              Vos compétences sont détectées automatiquement à partir de votre CV (RG4) afin de vous proposer des projets et offres adaptés.
            </p>
          </div>
          <Link
            to="/espace-etudiant/profil"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800"
          >
            Déposer mon CV <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Carte>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {donnees ? (
          <>
            <CarteStat libelle="Compétences déclarées" valeur={donnees.profil?.competences.length ?? 0} Icone={Tags} />
            <CarteStat libelle="Tâches à réaliser" valeur={tachesOuvertes.length} Icone={ListChecks} accent="bg-amber-50 text-amber-600" />
            <CarteStat libelle="Équipes" valeur={donnees.equipes.length} Icone={Users} accent="bg-emerald-50 text-emerald-600" />
            <CarteStat libelle="Demandes de connexion" valeur={donnees.demandes} Icone={UserPlus} accent="bg-sky-50 text-sky-600" />
          </>
        ) : (
          Array.from({ length: 4 }, (_, i) => <Squelette key={i} className="h-21 rounded-2xl" />)
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Carte className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <Sparkles className="size-4 text-brand-600" aria-hidden="true" /> Recommandé pour vous
            </h2>
            <Link to="/espace-etudiant/opportunites" className="text-sm font-medium text-brand-700 hover:underline">
              Tout voir
            </Link>
          </div>
          {!donnees ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Squelette key={i} className="h-14" />)}</div>
          ) : recommandations.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aucune correspondance pour l’instant. Complétez vos compétences ou déposez votre CV.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recommandations.map((m) => (
                <li key={`${m.origine}-${m.id}`} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{m.titre}</p>
                    <p className="text-xs text-slate-500">
                      {m.origine === 'offre' ? 'Offre' : 'Projet'} · {LIBELLES_TYPE[m.type] ?? m.type}
                    </p>
                  </div>
                  <BadgeScore score={m.score} />
                </li>
              ))}
            </ul>
          )}
        </Carte>

        <Carte className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <CalendarClock className="size-4 text-brand-600" aria-hidden="true" /> Prochaines tâches
            </h2>
            <Link to="/espace-etudiant/taches" className="text-sm font-medium text-brand-700 hover:underline">
              Gérer
            </Link>
          </div>
          {!donnees ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Squelette key={i} className="h-14" />)}</div>
          ) : tachesOuvertes.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune tâche en attente. 🎉</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tachesOuvertes.slice(0, 5).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{t.titre}</p>
                    <p className="truncate text-xs text-slate-500">
                      {t.titreProjet} · échéance {formaterDate(t.dateEcheance)}
                    </p>
                  </div>
                  {t.enRetard ? (
                    <BadgeEtat couleur="rouge">En retard</BadgeEtat>
                  ) : (
                    <BadgeEtat couleur={t.statut === 'EN_COURS' ? 'bleu' : 'gris'}>
                      {LIBELLES_STATUT_TACHE[t.statut]}
                    </BadgeEtat>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Carte>
      </div>

      {donnees && donnees.equipes.length > 0 && (
        <Carte className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <Users className="size-4 text-brand-600" aria-hidden="true" /> Mes équipes
            </h2>
            <Link to="/espace-etudiant/equipes" className="text-sm font-medium text-brand-700 hover:underline">
              Détails
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {donnees.equipes.map((e) => (
              <div key={e.id} className="rounded-xl border border-slate-200 p-4">
                <p className="font-medium text-slate-900">{e.nomEquipe}</p>
                <p className="text-sm text-slate-500">{e.titreProjet}</p>
                <p className="mt-2 text-xs text-slate-400">{e.membres.length} membre(s)</p>
              </div>
            ))}
          </div>
        </Carte>
      )}
    </div>
  )
}
