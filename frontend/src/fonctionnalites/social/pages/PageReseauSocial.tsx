import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Check,
  MessageCircle,
  Pencil,
  Search,
  Send,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from 'lucide-react'
import { Link } from 'react-router'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { Champ } from '@/composants/ui/Champ'
import { Squelette } from '@/composants/ui/Squelette'
import { ZoneDeTexte } from '@/composants/ui/ZoneDeTexte'
import { formaterDateHeure } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { etudiantApi, messageErreur } from '@/fonctionnalites/etudiant/api/etudiant.api'
import {
  Avatar,
  Bandeau,
  EnTetePage,
  EtatVide,
  ListeCompetences,
} from '@/fonctionnalites/etudiant/composants/Elements'
import { Fenetre } from '@/fonctionnalites/etudiant/composants/Fenetre'
import type {
  Auteur,
  Commentaire,
  ConnexionSociale,
  ProfilPublic,
  Publication,
} from '@/fonctionnalites/etudiant/types'

type Onglet = 'fil' | 'reseau' | 'decouvrir'

function nomComplet(a: Auteur): string {
  return `${a.prenom} ${a.nom}`
}

export default function PageReseauSocial() {
  const [onglet, setOnglet] = useState<Onglet>('fil')
  const [monId, setMonId] = useState<number | null>(null)
  const [erreur, setErreur] = useState('')
  const [profilOuvert, setProfilOuvert] = useState<number | null>(null)
  const [demandesEnAttente, setDemandesEnAttente] = useState(0)

  useEffect(() => {
    etudiantApi.getProfil().then((p) => setMonId(p.id)).catch(() => undefined)
    etudiantApi.getDemandesRecues().then((d) => setDemandesEnAttente(d.length)).catch(() => undefined)
  }, [])

  const signalerErreur = useCallback((cause: unknown, defaut: string) => {
    setErreur(messageErreur(cause, defaut))
  }, [])

  const onglets: Array<[Onglet, string]> = [
    ['fil', 'Fil d’actualité'],
    ['reseau', demandesEnAttente > 0 ? `Mon réseau (${demandesEnAttente})` : 'Mon réseau'],
    ['decouvrir', 'Découvrir'],
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <EnTetePage titre="Réseau social EMIT" description="Partagez, commentez et connectez-vous avec les autres étudiants." />

      {erreur && <Bandeau type="erreur" onFermer={() => setErreur('')}>{erreur}</Bandeau>}

      <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
        {onglets.map(([valeur, libelle]) => (
          <button
            key={valeur}
            type="button"
            role="tab"
            aria-selected={onglet === valeur}
            onClick={() => setOnglet(valeur)}
            className={cn(
              'flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              onglet === valeur ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {libelle}
          </button>
        ))}
      </div>

      {onglet === 'fil' && <Fil monId={monId} onErreur={signalerErreur} onProfil={setProfilOuvert} />}
      {onglet === 'reseau' && (
        <MonReseau
          monId={monId}
          onErreur={signalerErreur}
          onProfil={setProfilOuvert}
          onDemandes={setDemandesEnAttente}
        />
      )}
      {onglet === 'decouvrir' && <Decouvrir monId={monId} onErreur={signalerErreur} onProfil={setProfilOuvert} />}

      {profilOuvert !== null && (
        <FenetreProfil
          idEtudiant={profilOuvert}
          estMoi={profilOuvert === monId}
          onFermer={() => setProfilOuvert(null)}
          onErreur={signalerErreur}
        />
      )}
    </div>
  )
}

interface PropsSection {
  monId: number | null
  onErreur: (cause: unknown, defaut: string) => void
  onProfil: (id: number) => void
}

// ——— Fil d'actualité ———

function Fil({ monId, onErreur, onProfil }: PropsSection) {
  const [publications, setPublications] = useState<Publication[] | null>(null)
  const [texte, setTexte] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    let actif = true
    etudiantApi
      .getFil()
      .then((p) => actif && setPublications(p))
      .catch((cause) => {
        if (!actif) return
        setPublications([])
        onErreur(cause, 'Impossible de charger le fil d’actualité.')
      })
    return () => {
      actif = false
    }
  }, [onErreur])

  async function publier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const contenu = texte.trim()
    if (!contenu) return
    setEnvoi(true)
    try {
      const pub = await etudiantApi.publier(contenu)
      setPublications((liste) => [pub, ...(liste ?? [])])
      setTexte('')
    } catch (cause) {
      onErreur(cause, 'La publication a échoué.')
    } finally {
      setEnvoi(false)
    }
  }

  function remplacer(pub: Publication) {
    setPublications((liste) => liste?.map((p) => (p.id === pub.id ? pub : p)) ?? null)
  }

  function retirer(id: number) {
    setPublications((liste) => liste?.filter((p) => p.id !== id) ?? null)
  }

  return (
    <div className="space-y-4">
      <Carte className="p-4">
        <form onSubmit={(e) => void publier(e)} className="space-y-3">
          <ZoneDeTexte
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Partagez une idée, un projet ou une question…"
            rows={3}
            aria-label="Nouvelle publication"
            className="resize-none"
          />
          <div className="flex justify-end">
            <Bouton type="submit" taille="petit" chargement={envoi} disabled={!texte.trim()}>
              Publier <Send className="size-4" aria-hidden="true" />
            </Bouton>
          </div>
        </form>
      </Carte>

      {publications === null ? (
        [0, 1, 2].map((i) => <Squelette key={i} className="h-36 rounded-2xl" />)
      ) : publications.length === 0 ? (
        <EtatVide Icone={MessageCircle} titre="Aucune publication pour le moment">
          Soyez le premier à lancer la discussion !
        </EtatVide>
      ) : (
        publications.map((pub) => (
          <CartePublication
            key={pub.id}
            publication={pub}
            estAuteur={pub.auteur.idEtudiant === monId}
            monId={monId}
            onMaj={remplacer}
            onSuppression={retirer}
            onErreur={onErreur}
            onProfil={onProfil}
          />
        ))
      )}
    </div>
  )
}

function CartePublication({
  publication,
  estAuteur,
  monId,
  onMaj,
  onSuppression,
  onErreur,
  onProfil,
}: {
  publication: Publication
  estAuteur: boolean
  monId: number | null
  onMaj: (p: Publication) => void
  onSuppression: (id: number) => void
  onErreur: (cause: unknown, defaut: string) => void
  onProfil: (id: number) => void
}) {
  const [edition, setEdition] = useState(false)
  const [brouillon, setBrouillon] = useState(publication.contenu)
  const [commentairesOuverts, setCommentairesOuverts] = useState(false)
  const [commentaires, setCommentaires] = useState<Commentaire[] | null>(null)
  const [nouveau, setNouveau] = useState('')
  const [occupe, setOccupe] = useState(false)

  async function enregistrer() {
    const contenu = brouillon.trim()
    if (!contenu) return
    setOccupe(true)
    try {
      onMaj(await etudiantApi.modifierPublication(publication.id, contenu))
      setEdition(false)
    } catch (cause) {
      onErreur(cause, 'La modification a échoué.')
    } finally {
      setOccupe(false)
    }
  }

  async function supprimer() {
    if (!window.confirm('Supprimer définitivement cette publication ?')) return
    try {
      await etudiantApi.supprimerPublication(publication.id)
      onSuppression(publication.id)
    } catch (cause) {
      onErreur(cause, 'La suppression a échoué.')
    }
  }

  async function basculerCommentaires() {
    const ouvrir = !commentairesOuverts
    setCommentairesOuverts(ouvrir)
    if (ouvrir && commentaires === null) {
      try {
        setCommentaires(await etudiantApi.getCommentaires(publication.id))
      } catch (cause) {
        setCommentaires([])
        onErreur(cause, 'Impossible de charger les commentaires.')
      }
    }
  }

  async function commenter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const contenu = nouveau.trim()
    if (!contenu) return
    setOccupe(true)
    try {
      const c = await etudiantApi.commenter(publication.id, contenu)
      setCommentaires((liste) => [...(liste ?? []), c])
      setNouveau('')
      onMaj({ ...publication, nombreCommentaires: publication.nombreCommentaires + 1 })
    } catch (cause) {
      onErreur(cause, 'Le commentaire n’a pas pu être publié.')
    } finally {
      setOccupe(false)
    }
  }

  async function supprimerCommentaire(id: number) {
    try {
      await etudiantApi.supprimerCommentaire(id)
      setCommentaires((liste) => liste?.filter((c) => c.id !== id) ?? null)
      onMaj({ ...publication, nombreCommentaires: Math.max(0, publication.nombreCommentaires - 1) })
    } catch (cause) {
      onErreur(cause, 'La suppression du commentaire a échoué.')
    }
  }

  return (
    <Carte className="p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <button type="button" onClick={() => onProfil(publication.auteur.idEtudiant)} className="flex items-center gap-3 text-left">
          <Avatar nom={nomComplet(publication.auteur)} />
          <span>
            <span className="block text-sm font-semibold text-slate-900 hover:underline">
              {nomComplet(publication.auteur)}
            </span>
            <span className="block text-xs text-slate-500">
              {publication.auteur.filiere ?? 'Étudiant'} · {formaterDateHeure(publication.datePublication)}
            </span>
          </span>
        </button>
        {estAuteur && !edition && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setEdition(true)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Modifier la publication"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => void supprimer()}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              aria-label="Supprimer la publication"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {edition ? (
        <div className="space-y-2">
          <ZoneDeTexte value={brouillon} onChange={(e) => setBrouillon(e.target.value)} rows={3} aria-label="Modifier le contenu" />
          <div className="flex justify-end gap-2">
            <Bouton variante="fantome" taille="petit" onClick={() => { setEdition(false); setBrouillon(publication.contenu) }}>
              Annuler
            </Bouton>
            <Bouton taille="petit" chargement={occupe} disabled={!brouillon.trim()} onClick={() => void enregistrer()}>
              Enregistrer
            </Bouton>
          </div>
        </div>
      ) : (
        <p className="text-sm leading-relaxed whitespace-pre-line text-slate-800">{publication.contenu}</p>
      )}

      <div className="mt-4 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => void basculerCommentaires()}
          aria-expanded={commentairesOuverts}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          {publication.nombreCommentaires} commentaire(s)
        </button>

        {commentairesOuverts && (
          <div className="mt-3 space-y-3">
            {commentaires === null ? (
              <Squelette className="h-10" />
            ) : (
              commentaires.map((c) => (
                <div key={c.id} className="flex gap-2">
                  <Avatar nom={nomComplet(c.auteur)} taille="petit" />
                  <div className="min-w-0 flex-1 rounded-xl bg-slate-50 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-800">
                        {nomComplet(c.auteur)}{' '}
                        <span className="font-normal text-slate-400">· {formaterDateHeure(c.dateCommentaire)}</span>
                      </p>
                      {c.auteur.idEtudiant === monId && (
                        <button
                          type="button"
                          onClick={() => void supprimerCommentaire(c.id)}
                          className="text-slate-400 hover:text-red-600"
                          aria-label="Supprimer le commentaire"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm whitespace-pre-line text-slate-700">{c.contenu}</p>
                  </div>
                </div>
              ))
            )}
            <form onSubmit={(e) => void commenter(e)} className="flex gap-2">
              <Champ
                value={nouveau}
                onChange={(e) => setNouveau(e.target.value)}
                placeholder="Écrire un commentaire…"
                aria-label="Écrire un commentaire"
              />
              <Bouton type="submit" taille="petit" disabled={!nouveau.trim() || occupe} aria-label="Commenter">
                <Send className="size-4" aria-hidden="true" />
              </Bouton>
            </form>
          </div>
        )}
      </div>
    </Carte>
  )
}

// ——— Mon réseau ———

function MonReseau({
  monId,
  onErreur,
  onProfil,
  onDemandes,
}: PropsSection & { onDemandes: (n: number) => void }) {
  const [connexions, setConnexions] = useState<ConnexionSociale[] | null>(null)
  const [demandes, setDemandes] = useState<ConnexionSociale[] | null>(null)

  useEffect(() => {
    let actif = true
    Promise.all([etudiantApi.getConnexions(), etudiantApi.getDemandesRecues()])
      .then(([c, d]) => {
        if (!actif) return
        setConnexions(c)
        setDemandes(d)
      })
      .catch((cause) => {
        if (!actif) return
        setConnexions([])
        setDemandes([])
        onErreur(cause, 'Impossible de charger votre réseau.')
      })
    return () => {
      actif = false
    }
  }, [onErreur])

  async function repondre(demande: ConnexionSociale, accepter: boolean) {
    try {
      const maj = await etudiantApi.repondreConnexion(demande.id, accepter)
      const restantes = (demandes ?? []).filter((d) => d.id !== demande.id)
      setDemandes(restantes)
      onDemandes(restantes.length)
      if (accepter) setConnexions((liste) => [maj, ...(liste ?? [])])
    } catch (cause) {
      onErreur(cause, 'La réponse n’a pas pu être enregistrée.')
    }
  }

  async function retirer(connexion: ConnexionSociale) {
    if (!window.confirm('Retirer cette personne de votre réseau ?')) return
    try {
      await etudiantApi.supprimerConnexion(connexion.id)
      setConnexions((liste) => liste?.filter((c) => c.id !== connexion.id) ?? null)
    } catch (cause) {
      onErreur(cause, 'La connexion n’a pas pu être supprimée.')
    }
  }

  const autre = (c: ConnexionSociale) => (c.demandeur.idEtudiant === monId ? c.destinataire : c.demandeur)

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 font-semibold text-slate-900">Demandes reçues</h2>
        {demandes === null ? (
          <Squelette className="h-16 rounded-2xl" />
        ) : demandes.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune demande en attente.</p>
        ) : (
          <div className="space-y-2">
            {demandes.map((d) => (
              <Carte key={d.id} className="flex items-center gap-3 p-3">
                <button type="button" onClick={() => onProfil(d.demandeur.idEtudiant)} className="flex flex-1 items-center gap-3 text-left">
                  <Avatar nom={nomComplet(d.demandeur)} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-900">{nomComplet(d.demandeur)}</span>
                    <span className="block text-xs text-slate-500">{d.demandeur.filiere ?? 'Étudiant'}</span>
                  </span>
                </button>
                <Bouton taille="petit" onClick={() => void repondre(d, true)}>
                  <Check className="size-4" aria-hidden="true" /> Accepter
                </Bouton>
                <Bouton variante="fantome" taille="petit" onClick={() => void repondre(d, false)}>
                  Refuser
                </Bouton>
              </Carte>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-semibold text-slate-900">
          Mes connexions {connexions && <span className="font-normal text-slate-400">({connexions.length})</span>}
        </h2>
        {connexions === null ? (
          <Squelette className="h-32 rounded-2xl" />
        ) : connexions.length === 0 ? (
          <EtatVide Icone={Users} titre="Votre réseau est vide">
            Rendez-vous dans l’onglet « Découvrir » pour trouver d’autres étudiants.
          </EtatVide>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {connexions.map((c) => {
              const personne = autre(c)
              return (
                <Carte key={c.id} className="flex items-center gap-3 p-3">
                  <button type="button" onClick={() => onProfil(personne.idEtudiant)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <Avatar nom={nomComplet(personne)} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">{nomComplet(personne)}</span>
                      <span className="block text-xs text-slate-500">{personne.filiere ?? 'Étudiant'}</span>
                    </span>
                  </button>
                  <Link
                    to="/espace-etudiant/messagerie"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
                    aria-label={`Écrire à ${nomComplet(personne)}`}
                    title="Écrire"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void retirer(c)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Retirer ${nomComplet(personne)}`}
                    title="Retirer"
                  >
                    <UserX className="size-4" aria-hidden="true" />
                  </button>
                </Carte>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

// ——— Découvrir ———

function Decouvrir({ monId, onErreur, onProfil }: PropsSection) {
  const [q, setQ] = useState('')
  const [resultats, setResultats] = useState<Auteur[] | null>(null)

  useEffect(() => {
    let actif = true
    const minuteur = window.setTimeout(() => {
      etudiantApi
        .rechercherEtudiants(q)
        .then((r) => actif && setResultats(r))
        .catch((cause) => {
          if (!actif) return
          setResultats([])
          onErreur(cause, 'La recherche a échoué.')
        })
    }, 300)
    return () => {
      actif = false
      window.clearTimeout(minuteur)
    }
  }, [q, onErreur])

  const autres = resultats?.filter((a) => a.idEtudiant !== monId) ?? null

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <Champ
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher par nom, prénom ou filière…"
          className="pl-9"
          aria-label="Rechercher un étudiant"
        />
      </div>
      {autres === null ? (
        <div className="grid gap-2 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <Squelette key={i} className="h-16 rounded-2xl" />)}</div>
      ) : autres.length === 0 ? (
        <EtatVide Icone={Search} titre="Aucun étudiant trouvé" />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {autres.map((a) => (
            <button
              key={a.idEtudiant}
              type="button"
              onClick={() => onProfil(a.idEtudiant)}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-brand-300"
            >
              <Avatar nom={nomComplet(a)} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900">{nomComplet(a)}</span>
                <span className="block text-xs text-slate-500">{a.filiere ?? 'Étudiant'}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ——— Profil public ———

function FenetreProfil({
  idEtudiant,
  estMoi,
  onFermer,
  onErreur,
}: {
  idEtudiant: number
  estMoi: boolean
  onFermer: () => void
  onErreur: (cause: unknown, defaut: string) => void
}) {
  const [profil, setProfil] = useState<ProfilPublic | null>(null)
  const [publications, setPublications] = useState<Publication[] | null>(null)
  const [demande, setDemande] = useState(false)

  useEffect(() => {
    let actif = true
    Promise.all([etudiantApi.getProfilPublic(idEtudiant), etudiantApi.getFil(idEtudiant)])
      .then(([p, pubs]) => {
        if (!actif) return
        setProfil(p)
        setPublications(pubs)
      })
      .catch((cause) => {
        if (!actif) return
        onErreur(cause, 'Profil indisponible.')
        onFermer()
      })
    return () => {
      actif = false
    }
  }, [idEtudiant, onErreur, onFermer])

  async function seConnecter() {
    setDemande(true)
    try {
      await etudiantApi.demanderConnexion(idEtudiant)
      setProfil((p) => (p ? { ...p, statutConnexionAvecMoi: 'EN_ATTENTE' } : p))
    } catch (cause) {
      onErreur(cause, 'La demande de connexion a échoué.')
    } finally {
      setDemande(false)
    }
  }

  const statut = profil?.statutConnexionAvecMoi ?? null

  return (
    <Fenetre titre={profil ? `${profil.prenom} ${profil.nom}` : 'Profil'} onFermer={onFermer}>
      {!profil ? (
        <div className="space-y-3">
          <Squelette className="h-12 w-1/2" />
          <Squelette className="h-20" />
        </div>
      ) : (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar nom={`${profil.prenom} ${profil.nom}`} />
            <div className="flex-1">
              <p className="text-slate-600">
                {[profil.filiere, profil.niveau].filter(Boolean).join(' · ') || 'Étudiant EMIT'}
              </p>
              <p className="text-xs text-slate-400">{profil.nombreConnexions} connexion(s)</p>
            </div>
            {!estMoi &&
              (statut === 'ACCEPTEE' ? (
                <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                  <UserCheck className="size-4" aria-hidden="true" /> Connecté(e)
                </span>
              ) : statut === 'EN_ATTENTE' ? (
                <span className="text-slate-500">Demande en attente</span>
              ) : (
                <Bouton taille="petit" chargement={demande} onClick={() => void seConnecter()}>
                  <UserPlus className="size-4" aria-hidden="true" /> Se connecter
                </Bouton>
              ))}
          </div>
          {profil.bio && <p className="whitespace-pre-line text-slate-700">{profil.bio}</p>}
          <div>
            <p className="mb-2 font-medium text-slate-800">Compétences</p>
            <ListeCompetences competences={profil.competences.map((c) => c.nom)} />
          </div>
          <div>
            <p className="mb-2 font-medium text-slate-800">Publications récentes</p>
            {publications === null ? (
              <Squelette className="h-12" />
            ) : publications.length === 0 ? (
              <p className="text-slate-500">Aucune publication.</p>
            ) : (
              <ul className="space-y-2">
                {publications.slice(0, 5).map((p) => (
                  <li key={p.id} className="rounded-xl bg-slate-50 p-3">
                    <p className="line-clamp-3 whitespace-pre-line text-slate-700">{p.contenu}</p>
                    <p className="mt-1 text-xs text-slate-400">{formaterDateHeure(p.datePublication)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Fenetre>
  )
}
