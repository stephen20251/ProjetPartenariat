import { useEffect, useMemo, useState } from 'react'
import { Building2, FolderKanban, Search, Users } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Squelette } from '@/composants/ui/Squelette'
import { formaterDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { etudiantApi, messageErreur } from '../api/etudiant.api'
import {
  Bandeau,
  BarreProgression,
  EnTetePage,
  EtatVide,
  ListeCompetences,
} from '../composants/Elements'
import type { Projet, StatutProjet } from '../types'
import { LIBELLES_STATUT_PROJET, LIBELLES_TYPE } from '../types'

type Filtre = 'TOUS' | 'MES_PROJETS' | StatutProjet

export default function PageProjetsEtudiant() {
  const [projets, setProjets] = useState<Projet[] | null>(null)
  const [mesProjets, setMesProjets] = useState<Set<number>>(new Set())
  const [filtre, setFiltre] = useState<Filtre>('TOUS')
  const [recherche, setRecherche] = useState('')
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true
    Promise.all([etudiantApi.getProjets(), etudiantApi.getMesEquipes()])
      .then(([p, e]) => {
        if (!actif) return
        setProjets(p)
        setMesProjets(new Set(e.map((eq) => eq.idProjet)))
      })
      .catch((cause) => {
        if (!actif) return
        setProjets([])
        setErreur(messageErreur(cause, 'Impossible de charger les projets.'))
      })
    return () => {
      actif = false
    }
  }, [])

  const visibles = useMemo(() => {
    if (!projets) return null
    const q = recherche.trim().toLowerCase()
    return projets.filter((p) => {
      if (filtre === 'MES_PROJETS' && !mesProjets.has(p.id)) return false
      if (filtre !== 'TOUS' && filtre !== 'MES_PROJETS' && p.statut !== filtre) return false
      if (!q) return true
      return [p.titre, p.description ?? '', p.nomPartenaire].join(' ').toLowerCase().includes(q)
    })
  }, [projets, filtre, recherche, mesProjets])

  const filtres: Array<[Filtre, string]> = [
    ['TOUS', 'Tous'],
    ['MES_PROJETS', 'Mes projets'],
    ['EN_COURS', 'En cours'],
    ['TERMINE', 'Terminés'],
  ]

  return (
    <div className="space-y-6">
      <EnTetePage
        titre="Projets"
        description="Projets en cours et réalisés avec les partenaires de l’EMIT."
      />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1">
          {filtres.map(([valeur, libelle]) => (
            <button
              key={valeur}
              type="button"
              aria-pressed={filtre === valeur}
              onClick={() => setFiltre(valeur)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                filtre === valeur ? 'bg-brand-700 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
              )}
            >
              {libelle}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <Champ
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un projet…"
            className="pl-9"
            aria-label="Rechercher un projet"
          />
        </div>
      </div>

      {visibles === null ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <Squelette key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : visibles.length === 0 ? (
        <EtatVide Icone={FolderKanban} titre="Aucun projet à afficher">
          {filtre === 'MES_PROJETS'
            ? 'Vous ne faites encore partie d’aucune équipe projet.'
            : 'Aucun projet ne correspond à ces critères.'}
        </EtatVide>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibles.map((p) => (
            <Carte key={p.id} className={cn('flex flex-col p-5', mesProjets.has(p.id) && 'ring-2 ring-brand-200')}>
              <div className="mb-2 flex items-start justify-between gap-3">
                <h3 className="font-semibold text-slate-900">{p.titre}</h3>
                <BadgeEtat couleur={p.statut === 'TERMINE' ? 'vert' : 'bleu'}>
                  {LIBELLES_STATUT_PROJET[p.statut]}
                </BadgeEtat>
              </div>
              <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Building2 className="size-3.5" aria-hidden="true" /> {p.nomPartenaire}
                </span>
                <span aria-hidden="true">·</span>
                <span>{LIBELLES_TYPE[p.type] ?? p.type}</span>
                {mesProjets.has(p.id) && (
                  <span className="flex items-center gap-1 font-medium text-brand-700">
                    <Users className="size-3.5" aria-hidden="true" /> Mon équipe
                  </span>
                )}
              </p>
              {p.description && <p className="mb-4 line-clamp-3 text-sm text-slate-600">{p.description}</p>}
              <div className="mt-auto space-y-3">
                <BarreProgression valeur={p.tauxAvancement} />
                <ListeCompetences competences={p.competencesRequises.map((c) => c.nom)} />
                <p className="text-xs text-slate-400">
                  {formaterDate(p.dateDebut)} → {formaterDate(p.dateFin)}
                  {p.responsable && ` · Responsable : ${p.responsable.nom}`}
                </p>
              </div>
            </Carte>
          ))}
        </div>
      )}
    </div>
  )
}
