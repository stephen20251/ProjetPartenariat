import { useCallback, useEffect, useMemo, useState } from 'react'
import { Briefcase, Building2, Check, FolderKanban, Search, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Squelette } from '@/composants/ui/Squelette'
import { formaterDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { etudiantApi, messageErreur } from '../api/etudiant.api'
import {
  Bandeau,
  BadgeScore,
  EnTetePage,
  EtatVide,
  ListeCompetences,
} from '../composants/Elements'
import { Fenetre } from '../composants/Fenetre'
import type { Correspondance, Offre, Projet, TypeOffre } from '../types'
import { LIBELLES_TYPE } from '../types'

type Onglet = 'recommandations' | 'offres'
type Detail =
  | { genre: 'offre'; id: number; match?: Correspondance }
  | { genre: 'projet'; id: number; match?: Correspondance }

export default function PageOpportunites() {
  const [onglet, setOnglet] = useState<Onglet>('recommandations')
  const [projetsMatch, setProjetsMatch] = useState<Correspondance[] | null>(null)
  const [offresMatch, setOffresMatch] = useState<Correspondance[] | null>(null)
  const [offres, setOffres] = useState<Offre[] | null>(null)
  const [typeFiltre, setTypeFiltre] = useState<TypeOffre | ''>('')
  const [recherche, setRecherche] = useState('')
  const [erreur, setErreur] = useState('')
  const [detail, setDetail] = useState<Detail | null>(null)

  useEffect(() => {
    let actif = true
    Promise.all([etudiantApi.getProjetsCompatibles(), etudiantApi.getOffresCompatibles()])
      .then(([p, o]) => {
        if (!actif) return
        setProjetsMatch(p)
        setOffresMatch(o)
      })
      .catch((cause) => {
        if (!actif) return
        setProjetsMatch([])
        setOffresMatch([])
        setErreur(messageErreur(cause, 'Impossible de charger vos recommandations.'))
      })
    return () => {
      actif = false
    }
  }, [])

  useEffect(() => {
    if (onglet !== 'offres') return
    let actif = true
    etudiantApi
      .getOffres(typeFiltre || undefined)
      .then((o) => actif && setOffres(o))
      .catch((cause) => {
        if (!actif) return
        setOffres([])
        setErreur(messageErreur(cause, 'Impossible de charger les offres.'))
      })
    return () => {
      actif = false
    }
  }, [onglet, typeFiltre])

  const scoresOffres = useMemo(
    () => new Map((offresMatch ?? []).map((m) => [m.id, m])),
    [offresMatch],
  )

  const offresFiltrees = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!offres) return null
    if (!q) return offres
    return offres.filter((o) =>
      [o.titre, o.description ?? '', o.nomPartenaire, ...o.competencesRequises.map((c) => c.nom)]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [offres, recherche])

  const fermer = useCallback(() => setDetail(null), [])

  return (
    <div className="space-y-6">
      <EnTetePage
        titre="Opportunités"
        description="Projets et offres de stage proposés par les partenaires, classés selon vos compétences."
      />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 sm:w-fit" role="tablist">
        {([
          ['recommandations', 'Recommandées pour moi', Sparkles],
          ['offres', 'Toutes les offres', Briefcase],
        ] as const).map(([valeur, libelle, Icone]) => (
          <button
            key={valeur}
            type="button"
            role="tab"
            aria-selected={onglet === valeur}
            onClick={() => setOnglet(valeur)}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              onglet === valeur ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <Icone className="size-4" aria-hidden="true" /> {libelle}
          </button>
        ))}
      </div>

      {onglet === 'recommandations' ? (
        <div className="space-y-8">
          <SectionMatchs
            titre="Projets en cours compatibles"
            Icone={FolderKanban}
            matchs={projetsMatch}
            onDetail={(m) => setDetail({ genre: 'projet', id: m.id, match: m })}
          />
          <SectionMatchs
            titre="Offres compatibles"
            Icone={Briefcase}
            matchs={offresMatch}
            onDetail={(m) => setDetail({ genre: 'offre', id: m.id, match: m })}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <Champ
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher (titre, entreprise, compétence)…"
                className="pl-9"
                aria-label="Rechercher une offre"
              />
            </div>
            <select
              value={typeFiltre}
              onChange={(e) => {
                setOffres(null)
                setTypeFiltre(e.target.value as TypeOffre | '')
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              aria-label="Filtrer par type"
            >
              <option value="">Tous les types</option>
              <option value="STAGE">Stages</option>
              <option value="PROJET">Projets</option>
            </select>
          </div>

          {offresFiltrees === null ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => <Squelette key={i} className="h-40 rounded-2xl" />)}
            </div>
          ) : offresFiltrees.length === 0 ? (
            <EtatVide Icone={Briefcase} titre="Aucune offre disponible">
              Les partenaires n’ont pas encore publié d’offre correspondant à ces critères.
            </EtatVide>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {offresFiltrees.map((o) => {
                const match = scoresOffres.get(o.id)
                return (
                  <Carte key={o.id} className="flex flex-col p-5">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-slate-900">{o.titre}</h3>
                      {match && <BadgeScore score={match.score} />}
                    </div>
                    <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-500">
                      <Building2 className="size-3.5" aria-hidden="true" /> {o.nomPartenaire}
                      <span aria-hidden="true">·</span>
                      <BadgeEtat couleur={o.type === 'STAGE' ? 'violet' : 'bleu'}>{LIBELLES_TYPE[o.type]}</BadgeEtat>
                    </p>
                    {o.description && <p className="mb-3 line-clamp-2 text-sm text-slate-600">{o.description}</p>}
                    <div className="mt-auto space-y-3">
                      <ListeCompetences competences={o.competencesRequises.map((c) => c.nom)} />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Publiée le {formaterDate(o.datePublication)}</span>
                        <Bouton variante="fantome" taille="petit" onClick={() => setDetail({ genre: 'offre', id: o.id, match })}>
                          Voir le détail
                        </Bouton>
                      </div>
                    </div>
                  </Carte>
                )
              })}
            </div>
          )}
        </div>
      )}

      {detail && <FenetreDetail detail={detail} onFermer={fermer} />}
    </div>
  )
}

function SectionMatchs({
  titre,
  Icone,
  matchs,
  onDetail,
}: {
  titre: string
  Icone: typeof Briefcase
  matchs: Correspondance[] | null
  onDetail: (m: Correspondance) => void
}) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
        <Icone className="size-4 text-brand-600" aria-hidden="true" /> {titre}
        {matchs && <span className="text-sm font-normal text-slate-400">({matchs.length})</span>}
      </h2>
      {matchs === null ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <Squelette key={i} className="h-44 rounded-2xl" />)}
        </div>
      ) : matchs.length === 0 ? (
        <EtatVide Icone={Icone} titre="Aucune correspondance pour le moment">
          Déposez votre CV ou complétez vos compétences depuis{' '}
          <Link to="/espace-etudiant/profil" className="font-medium text-brand-700 hover:underline">
            votre profil
          </Link>{' '}
          pour améliorer le matching.
        </EtatVide>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {matchs.map((m) => (
            <Carte key={m.id} className="flex flex-col p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 font-semibold text-slate-900" title={m.titre}>{m.titre}</h3>
                  <p className="text-xs text-slate-500">{LIBELLES_TYPE[m.type] ?? m.type}</p>
                </div>
                <BadgeScore score={m.score} />
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> Acquises
                  </p>
                  <ListeCompetences competences={m.competencesCommunes} ton="acquise" />
                </div>
                {m.competencesManquantes.length > 0 && (
                  <div>
                    <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                      <X className="size-3.5 text-red-500" aria-hidden="true" /> À développer
                    </p>
                    <ListeCompetences competences={m.competencesManquantes} ton="manquante" />
                  </div>
                )}
              </div>
              <Bouton variante="secondaire" taille="petit" className="mt-4 w-full" onClick={() => onDetail(m)}>
                Voir le détail
              </Bouton>
            </Carte>
          ))}
        </div>
      )}
    </section>
  )
}

function FenetreDetail({ detail, onFermer }: { detail: Detail; onFermer: () => void }) {
  const [element, setElement] = useState<Offre | Projet | null>(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true
    const requete =
      detail.genre === 'offre' ? etudiantApi.getOffre(detail.id) : etudiantApi.getProjet(detail.id)
    requete
      .then((e) => actif && setElement(e))
      .catch((cause) => actif && setErreur(messageErreur(cause, 'Détail indisponible.')))
    return () => {
      actif = false
    }
  }, [detail])

  const titre = element?.titre ?? detail.match?.titre ?? 'Détail'

  return (
    <Fenetre titre={titre} onFermer={onFermer}>
      {erreur ? (
        <Bandeau type="erreur">{erreur}</Bandeau>
      ) : !element ? (
        <div className="space-y-3">
          <Squelette className="h-5 w-1/2" />
          <Squelette className="h-20" />
          <Squelette className="h-8" />
        </div>
      ) : (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center gap-2 text-slate-600">
            <Building2 className="size-4" aria-hidden="true" /> {element.nomPartenaire}
            <BadgeEtat couleur="violet">{LIBELLES_TYPE[element.type] ?? element.type}</BadgeEtat>
            {detail.match && <BadgeScore score={detail.match.score} />}
          </div>
          <p className="whitespace-pre-line text-slate-700">{element.description || 'Aucune description fournie.'}</p>
          {'tauxAvancement' in element && (
            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <dt className="text-xs text-slate-500">Début</dt>
                <dd className="font-medium">{formaterDate(element.dateDebut)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Fin prévue</dt>
                <dd className="font-medium">{formaterDate(element.dateFin)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Avancement</dt>
                <dd className="font-medium">{element.tauxAvancement} %</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Responsable</dt>
                <dd className="font-medium">{element.responsable?.nom ?? '—'}</dd>
              </div>
            </dl>
          )}
          {'datePublication' in element && (
            <p className="text-xs text-slate-400">Publiée le {formaterDate(element.datePublication)}</p>
          )}
          <div>
            <p className="mb-2 font-medium text-slate-800">Compétences requises</p>
            {detail.match ? (
              <div className="space-y-2">
                <ListeCompetences competences={detail.match.competencesCommunes} ton="acquise" />
                {detail.match.competencesManquantes.length > 0 && (
                  <ListeCompetences competences={detail.match.competencesManquantes} ton="manquante" />
                )}
              </div>
            ) : (
              <ListeCompetences competences={element.competencesRequises.map((c) => c.nom)} />
            )}
          </div>
          <p className="rounded-xl border border-brand-100 bg-brand-50 p-3 text-slate-600">
            Intéressé(e) ? L’administration constitue les équipes selon les compétences (RG8).
            Signalez votre intérêt via la{' '}
            <Link to="/espace-etudiant/messagerie" className="font-medium text-brand-700 hover:underline">
              messagerie
            </Link>
            .
          </p>
        </div>
      )}
    </Fenetre>
  )
}
