import { useEffect, useMemo, useState } from 'react'
import { Check, FolderKanban, ListChecks, ListTodo, Plus, RefreshCw, Trash2, UserMinus, UsersRound, X } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { Champ } from '@/composants/ui/Champ'
import { IndicateurChargement } from '@/composants/ui/IndicateurChargement'
import { Tableau } from '@/composants/ui/Tableau'
import { formaterDate } from '@/lib/dates'
import { environnement } from '@/config/environnement'
import {
  ajouterMembreEquipeAdmin,
  affecterResponsableAdmin,
  changerCycleProjetAdmin,
  changerStatutTacheAdmin,
  creerTacheAdmin,
  modifierEquipeAdmin,
  obtenirEtudiantsAdmin,
  obtenirProjetsSuivi,
  obtenirResponsablesAdmin,
  obtenirTachesAdmin,
  retirerMembreEquipeAdmin,
  supprimerEquipeAdmin,
} from '../api/admin.api'
import type { EquipeProjetAdmin, EtudiantAdmin, ProjetSuiviAdmin, ResponsableAdmin, TacheAdmin } from '../types'

const LIBELLES_STATUT = {
  EN_ATTENTE: 'En attente',
  EN_COURS: 'En cours',
  TERMINE: 'Terminé',
  REJETE: 'Rejeté',
} as const

const COULEURS_STATUT = {
  EN_ATTENTE: 'ambre',
  EN_COURS: 'bleu',
  TERMINE: 'vert',
  REJETE: 'gris',
} as const

interface DonneesPageProjets {
  projets: ProjetSuiviAdmin[]
  taches: TacheAdmin[]
  etudiants: EtudiantAdmin[]
  responsables: ResponsableAdmin[]
}

async function obtenirDonneesPageProjets(): Promise<DonneesPageProjets> {
  const [projets, etudiants, responsables] = await Promise.all([
    obtenirProjetsSuivi(),
    obtenirEtudiantsAdmin(),
    obtenirResponsablesAdmin(),
  ])
  const tachesParProjet = await Promise.all(
    projets.map((projet) => obtenirTachesAdmin(projet.id)),
  )
  return { projets, etudiants, responsables, taches: tachesParProjet.flat() }
}

export default function PageGestionProjets() {
  const [projets, setProjets] = useState<ProjetSuiviAdmin[]>([])
  const [taches, setTaches] = useState<TacheAdmin[]>([])
  const [etudiants, setEtudiants] = useState<EtudiantAdmin[]>([])
  const [responsables, setResponsables] = useState<ResponsableAdmin[]>([])
  const [idSelectionne, setIdSelectionne] = useState<number | null>(null)
  const [chargement, setChargement] = useState(true)
  const [actionEnCours, setActionEnCours] = useState(false)
  const [maintenant, setMaintenant] = useState(0)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const [formulaireOuvert, setFormulaireOuvert] = useState<'equipe' | 'membre' | 'tache' | null>(null)
  const [nomEquipe, setNomEquipe] = useState('')
  const [idMembre, setIdMembre] = useState('')
  const [titreTache, setTitreTache] = useState('')
  const [idEtudiantTache, setIdEtudiantTache] = useState('')
  const [echeanceTache, setEcheanceTache] = useState('')
  const modeMaquette = environnement.modeMaquette

  function appliquerDonnees(donnees: DonneesPageProjets) {
    setProjets(donnees.projets)
    setEtudiants(donnees.etudiants)
    setResponsables(donnees.responsables)
    setTaches(donnees.taches)
    setMaintenant(Date.now())
    setIdSelectionne((courant) =>
      courant !== null && donnees.projets.some((projet) => projet.id === courant)
        ? courant
        : donnees.projets[0]?.id ?? null,
    )
  }

  async function charger() {
    setChargement(true)
    setErreur(null)
    try {
      appliquerDonnees(await obtenirDonneesPageProjets())
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    let actif = true
    async function initialiser() {
      try {
        const donnees = await obtenirDonneesPageProjets()
        if (!actif) return
        appliquerDonnees(donnees)
      } catch (cause) {
        if (actif) setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.')
      } finally {
        if (actif) setChargement(false)
      }
    }
    void initialiser()
    return () => { actif = false }
  }, [])

  const projetSelectionne = projets.find((projet) => projet.id === idSelectionne) ?? null
  const tachesProjet = useMemo(
    () => taches.filter((tache) => tache.idProjet === idSelectionne),
    [taches, idSelectionne],
  )
  const projetsEnCours = projets.filter((projet) => projet.statut === 'EN_COURS').length
  const equipesCreees = projets.filter((projet) => projet.idEquipe !== null).length
  const tachesEnRetard = taches.filter((tache) =>
    tache.statut !== 'TERMINE' && tache.dateEcheance !== null && Date.parse(tache.dateEcheance) < maintenant,
  ).length
  const colonnesMembres = [
    {
      libelle: 'Étudiant',
      rendu: (membre: EquipeProjetAdmin['membres'][number]) => (
        <span className="font-medium text-slate-900">{membre.nom}</span>
      ),
    },
    {
      libelle: 'Rôle',
      rendu: (membre: EquipeProjetAdmin['membres'][number]) => membre.role ?? '—',
    },
    {
      libelle: 'Actions',
      rendu: (membre: EquipeProjetAdmin['membres'][number]) => (
        <Bouton
          taille="petit"
          variante="fantome"
          disabled={actionEnCours}
          aria-label={`Retirer ${membre.nom}`}
          onClick={() => void gererMembre(false, membre.idEtudiant)}
        >
          <UserMinus className="size-4" aria-hidden="true" /> Retirer
        </Bouton>
      ),
    },
  ] as const
  const colonnesTaches = [
    {
      libelle: 'Tâche',
      rendu: (tache: TacheAdmin) => <span className="font-medium text-slate-900">{tache.titre}</span>,
    },
    {
      libelle: 'Étudiant',
      rendu: (tache: TacheAdmin) => tache.nomEtudiant ?? 'Non assignée',
    },
    {
      libelle: 'Échéance',
      rendu: (tache: TacheAdmin) => formaterDate(tache.dateEcheance),
    },
    {
      libelle: 'Statut',
      rendu: (tache: TacheAdmin) => (
        <select
          aria-label={`Statut de ${tache.titre}`}
          value={tache.statut}
          disabled={actionEnCours}
          onChange={(event) => void changerStatutTache(tache, event.target.value as TacheAdmin['statut'])}
          className="min-h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
        >
          <option value="A_FAIRE">À faire</option>
          <option value="EN_COURS">En cours</option>
          <option value="TERMINE">Terminée</option>
        </select>
      ),
    },
  ] as const

  function actualiserEquipe(equipe: EquipeProjetAdmin) {
    setProjets((courants) => courants.map((projet) => projet.id !== equipe.idProjet
      ? projet
      : {
          ...projet,
          equipe: equipe.nomEquipe,
          idEquipe: equipe.id,
          membres: equipe.membres,
        }))
  }

  function afficherErreur(cause: unknown, message: string) {
    setSucces(null)
    setErreur(cause instanceof Error ? cause.message : message)
  }

  async function gererEquipe() {
    if (!projetSelectionne || !nomEquipe.trim()) return
    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      const equipe = await modifierEquipeAdmin(
        projetSelectionne.id,
        projetSelectionne.idEquipe,
        nomEquipe.trim(),
      )
      actualiserEquipe(equipe)
      setNomEquipe('')
      setFormulaireOuvert(null)
      setSucces(projetSelectionne.idEquipe === null ? 'Équipe créée.' : 'Équipe renommée.')
    } catch (cause) {
      afficherErreur(cause, 'Mise à jour de l’équipe impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  async function gererMembre(ajouter: boolean, idEtudiant: number) {
    if (!projetSelectionne?.idEquipe) return
    const membre = projetSelectionne.membres.find((element) => element.idEtudiant === idEtudiant)
    if (!ajouter && membre && !window.confirm(
      `Retirer ${membre.nom} de l’équipe ? Ses tâches sur ce projet seront désassignées.`,
    )) return

    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      const equipe = ajouter
        ? await ajouterMembreEquipeAdmin(projetSelectionne.id, projetSelectionne.idEquipe, idEtudiant)
        : await retirerMembreEquipeAdmin(projetSelectionne.id, projetSelectionne.idEquipe, idEtudiant)
      actualiserEquipe(equipe)
      if (!ajouter) {
        setTaches((courantes) => courantes.map((tache) =>
          tache.idProjet === projetSelectionne.id && tache.idEtudiant === idEtudiant
            ? { ...tache, idEtudiant: null, nomEtudiant: null }
            : tache,
        ))
      }
      setIdMembre('')
      setFormulaireOuvert(null)
      setSucces(ajouter ? 'Membre ajouté à l’équipe.' : 'Membre retiré de l’équipe.')
    } catch (cause) {
      afficherErreur(cause, 'Mise à jour des membres impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  async function supprimerEquipe() {
    if (!projetSelectionne?.idEquipe || !window.confirm(
      `Supprimer l’équipe « ${projetSelectionne.equipe} » ? Cette action est définitive.`,
    )) return
    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      await supprimerEquipeAdmin(projetSelectionne.id, projetSelectionne.idEquipe)
      setProjets((courants) => courants.map((projet) => projet.id !== projetSelectionne.id
        ? projet
        : { ...projet, equipe: null, idEquipe: null, membres: [] }))
      setSucces('Équipe supprimée.')
    } catch (cause) {
      afficherErreur(cause, 'Suppression de l’équipe impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  async function affecterResponsable(idResponsable: number | null) {
    if (!projetSelectionne) return
    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      await affecterResponsableAdmin(projetSelectionne.id, idResponsable)
      const responsable = responsables.find((element) => element.id === idResponsable)
      setProjets((courants) => courants.map((projet) => projet.id !== projetSelectionne.id
        ? projet
        : {
            ...projet,
            responsable: responsable?.nom ?? null,
            responsableId: responsable?.id ?? null,
          }))
      setSucces('Responsable mis à jour.')
    } catch (cause) {
      afficherErreur(cause, 'Affectation impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  async function changerCycleProjet(action: 'valider' | 'rejeter' | 'cloturer') {
    if (!projetSelectionne) return
    const confirmation = action === 'valider'
      ? 'Valider cette proposition de projet ?'
      : action === 'rejeter'
        ? 'Rejeter cette proposition de projet ?'
        : 'Clôturer ce projet ? Son avancement passera à 100 %.'
    if (!window.confirm(confirmation)) return
    let motif: string | undefined
    if (action === 'rejeter') {
      const saisie = window.prompt('Motif du rejet (facultatif)')
      if (saisie === null) return
      motif = saisie.trim() || undefined
    }

    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      const resultat = await changerCycleProjetAdmin(projetSelectionne.id, action, motif)
      setProjets((courants) => courants.map((projet) => projet.id !== projetSelectionne.id
        ? projet
        : { ...projet, statut: resultat.statut, avancement: resultat.avancement }))
      setSucces(action === 'valider'
        ? 'Projet validé.'
        : action === 'rejeter'
          ? 'Projet rejeté.'
          : 'Projet clôturé.')
    } catch (cause) {
      afficherErreur(cause, 'Changement du statut du projet impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  async function ajouterTache(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!projetSelectionne || !idEtudiantTache) return
    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      const creee = await creerTacheAdmin({
        idProjet: projetSelectionne.id,
        idEtudiant: Number(idEtudiantTache),
        titre: titreTache.trim(),
        statut: 'A_FAIRE',
        dateEcheance: echeanceTache || null,
      })
      setTaches((courantes) => [...courantes, creee])
      setTitreTache('')
      setEcheanceTache('')
      setFormulaireOuvert(null)
      setSucces('Tâche créée.')
    } catch (cause) {
      afficherErreur(cause, 'Création impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  async function changerStatutTache(tache: TacheAdmin, statut: TacheAdmin['statut']) {
    setActionEnCours(true)
    setErreur(null)
    setSucces(null)
    try {
      const misAJour = await changerStatutTacheAdmin(tache.id, statut)
      setTaches((courantes) => courantes.map((element) =>
        element.id === misAJour.id ? misAJour : element,
      ))
      setSucces('Statut de la tâche mis à jour.')
    } catch (cause) {
      afficherErreur(cause, 'Mise à jour impossible.')
    } finally {
      setActionEnCours(false)
    }
  }

  if (chargement && projets.length === 0) {
    return <IndicateurChargement texte="Chargement des projets…" className="py-20" />
  }

  if (erreur && projets.length === 0) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6" role="alert">
        <h1 className="font-semibold text-red-900">Les projets sont indisponibles</h1>
        <p className="mt-2 text-sm text-red-800">{erreur}</p>
        <Bouton className="mt-4" variante="secondaire" chargement={chargement} onClick={() => void charger()}>
          Réessayer
        </Bouton>
      </section>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {modeMaquette && <span className="mb-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">Mode maquette · données fictives</span>}
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Projets, équipes et tâches</h1>
          <p className="mt-1 text-sm text-slate-500">Suivi des équipes projet, des responsables et des actions assignées.</p>
        </div>
        <Bouton variante="secondaire" chargement={chargement} onClick={() => void charger()}>
          <RefreshCw className="size-4" aria-hidden="true" /> Actualiser
        </Bouton>
      </div>
      {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
      {succes && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{succes}</p>}
      <section aria-label="Indicateurs des projets" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteStat libelle="Projets" valeur={projets.length} Icone={FolderKanban} />
        <CarteStat libelle="Projets en cours" valeur={projetsEnCours} Icone={ListChecks} accent="bg-sky-50 text-sky-600" />
        <CarteStat libelle="Équipes créées" valeur={equipesCreees} Icone={UsersRound} accent="bg-violet-50 text-violet-600" />
        <CarteStat libelle="Tâches en retard" valeur={tachesEnRetard} Icone={ListTodo} accent="bg-red-50 text-red-600" />
      </section>
      {projets.length === 0 ? (
        <Carte className="py-12 text-center text-sm text-slate-500">Aucun projet à afficher.</Carte>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(15rem,0.8fr)_minmax(0,2fr)]">
          <section className="space-y-3" aria-label="Liste des projets">
            {projets.map((projet) => (
              <button key={projet.id} type="button" onClick={() => { setIdSelectionne(projet.id); setIdEtudiantTache(''); setIdMembre(''); setFormulaireOuvert(null) }} className={`w-full rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${idSelectionne === projet.id ? 'border-brand-400 bg-brand-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                <span className="block font-medium text-slate-900">{projet.titre}</span>
                <span className="mt-1 block text-xs text-slate-500">{projet.partenaire}</span>
                <span className="mt-3 flex items-center justify-between gap-2"><BadgeEtat couleur={COULEURS_STATUT[projet.statut]}>{LIBELLES_STATUT[projet.statut]}</BadgeEtat><span className="text-xs text-slate-500">{projet.avancement}%</span></span>
              </button>
            ))}
          </section>

          {projetSelectionne && <div className="space-y-5">
            <Carte className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-lg font-semibold text-slate-900">{projetSelectionne.titre}</h2><p className="text-sm text-slate-500">{projetSelectionne.partenaire}</p></div>
                <div className="flex flex-wrap gap-2">
                  {projetSelectionne.statut === 'EN_ATTENTE' && <>
                    <Bouton taille="petit" disabled={actionEnCours} onClick={() => void changerCycleProjet('valider')}><Check className="size-4" aria-hidden="true" /> Valider</Bouton>
                    <Bouton taille="petit" variante="secondaire" disabled={actionEnCours} onClick={() => void changerCycleProjet('rejeter')}><X className="size-4" aria-hidden="true" /> Rejeter</Bouton>
                  </>}
                  {projetSelectionne.statut === 'EN_COURS' && <Bouton taille="petit" variante="secondaire" disabled={actionEnCours} onClick={() => void changerCycleProjet('cloturer')}>Clôturer</Bouton>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="responsable-projet" className="mb-2 block text-sm font-medium text-slate-700">Responsable du projet</label>
                  <select id="responsable-projet" value={projetSelectionne.responsableId ?? ''} disabled={actionEnCours} onChange={(event) => void affecterResponsable(event.target.value ? Number(event.target.value) : null)} className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-brand-600">
                    <option value="">Aucun responsable</option>
                    {responsables.map((responsable) => <option key={responsable.id} value={responsable.id}>{responsable.nom}</option>)}
                  </select>
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  <Bouton
                    taille="petit"
                    variante="secondaire"
                    disabled={actionEnCours}
                    onClick={() => {
                      setNomEquipe(projetSelectionne.equipe ?? '')
                      setFormulaireOuvert('equipe')
                    }}
                  >
                    <UsersRound className="size-4" aria-hidden="true" />
                    {projetSelectionne.equipe ? 'Renommer l’équipe' : 'Créer une équipe'}
                  </Bouton>
                  {projetSelectionne.equipe && <Bouton
                    taille="petit"
                    variante="secondaire"
                    disabled={actionEnCours || !etudiants.some((etudiant) => !projetSelectionne.membres.some((membre) => membre.idEtudiant === etudiant.id))}
                    onClick={() => { setIdMembre(''); setFormulaireOuvert('membre') }}
                  >
                    <Plus className="size-4" aria-hidden="true" /> Ajouter un membre
                  </Bouton>}
                </div>
              </div>
              {projetSelectionne.equipe && <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-medium text-slate-700">{projetSelectionne.equipe} · {projetSelectionne.membres.length} membre(s)</h3>
                  <Bouton taille="petit" variante="fantome" disabled={actionEnCours} onClick={() => void supprimerEquipe()}>
                    <Trash2 className="size-4" aria-hidden="true" /> Supprimer l’équipe
                  </Bouton>
                </div>
                {projetSelectionne.membres.length > 0
                  ? <div className="mt-3"><Tableau donnees={projetSelectionne.membres} colonnes={colonnesMembres} cle={(membre) => String(membre.idEtudiant)} vide="Aucun membre dans cette équipe." /></div>
                  : <p className="mt-3 rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">Aucun membre dans cette équipe.</p>}
              </div>}
            </Carte>

            <Carte className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-semibold text-slate-900">Tâches du projet</h2><p className="text-xs text-slate-500">Les tâches sont affichées ici en tableau.</p></div>
                <div className="flex items-center gap-2">
                  <BadgeEtat couleur="violet">{tachesProjet.length} tâche(s)</BadgeEtat>
                  <Bouton
                    taille="petit"
                    disabled={actionEnCours || projetSelectionne.statut !== 'EN_COURS' || !projetSelectionne.membres.length}
                    onClick={() => { setIdEtudiantTache(''); setFormulaireOuvert('tache') }}
                  >
                    <Plus className="size-4" aria-hidden="true" /> Nouvelle tâche
                  </Bouton>
                </div>
              </div>
              <div className="mt-4">
                <Tableau donnees={tachesProjet} colonnes={colonnesTaches} cle={(tache) => String(tache.id)} vide="Aucune tâche enregistrée pour ce projet." />
              </div>
            </Carte>
          </div>}
        </div>
      )}
      {formulaireOuvert && projetSelectionne && <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !actionEnCours) setFormulaireOuvert(null)
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="titre-formulaire-projet"
          className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="titre-formulaire-projet" className="text-lg font-semibold text-slate-900">
                {formulaireOuvert === 'equipe'
                  ? projetSelectionne.equipe ? 'Renommer l’équipe' : 'Créer une équipe'
                  : formulaireOuvert === 'membre' ? 'Ajouter un membre' : 'Créer une tâche'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{projetSelectionne.titre}</p>
            </div>
            <Bouton variante="fantome" taille="petit" aria-label="Fermer le formulaire" disabled={actionEnCours} onClick={() => setFormulaireOuvert(null)}>
              <X className="size-4" aria-hidden="true" />
            </Bouton>
          </div>
          {erreur && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
          {formulaireOuvert === 'equipe' && <form
            className="mt-5 space-y-4"
            onSubmit={(event) => { event.preventDefault(); void gererEquipe() }}
          >
            <label className="block text-sm font-medium text-slate-700">Nom de l’équipe
              <Champ className="mt-1" value={nomEquipe} onChange={(event) => setNomEquipe(event.target.value)} placeholder="Nom de l’équipe" required disabled={actionEnCours} />
            </label>
            <div className="flex justify-end gap-2">
              <Bouton type="button" variante="secondaire" disabled={actionEnCours} onClick={() => setFormulaireOuvert(null)}>Annuler</Bouton>
              <Bouton type="submit" chargement={actionEnCours}>{projetSelectionne.equipe ? 'Enregistrer' : 'Créer l’équipe'}</Bouton>
            </div>
          </form>}
          {formulaireOuvert === 'membre' && <form
            className="mt-5 space-y-4"
            onSubmit={(event) => { event.preventDefault(); if (idMembre) void gererMembre(true, Number(idMembre)) }}
          >
            <label className="block text-sm font-medium text-slate-700">Étudiant à ajouter
              <select
                aria-label="Étudiant à ajouter"
                value={idMembre}
                onChange={(event) => setIdMembre(event.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                required
                disabled={actionEnCours}
              >
                <option value="">Choisir un étudiant</option>
                {etudiants.filter((etudiant) => !projetSelectionne.membres.some((membre) => membre.idEtudiant === etudiant.id)).map((etudiant) => <option key={etudiant.id} value={etudiant.id}>{etudiant.prenom} {etudiant.nom} · {etudiant.numeroMatricule}</option>)}
              </select>
            </label>
            <div className="flex justify-end gap-2">
              <Bouton type="button" variante="secondaire" disabled={actionEnCours} onClick={() => setFormulaireOuvert(null)}>Annuler</Bouton>
              <Bouton type="submit" chargement={actionEnCours} disabled={!idMembre}><Plus className="size-4" aria-hidden="true" /> Ajouter</Bouton>
            </div>
          </form>}
          {formulaireOuvert === 'tache' && <form className="mt-5 space-y-4" onSubmit={(event) => void ajouterTache(event)}>
            <label className="block text-sm font-medium text-slate-700">Titre de la tâche
              <Champ className="mt-1" value={titreTache} onChange={(event) => setTitreTache(event.target.value)} placeholder="Titre de la tâche" required disabled={actionEnCours} />
            </label>
            <label className="block text-sm font-medium text-slate-700">Étudiant assigné
              <select
                aria-label="Étudiant assigné"
                value={idEtudiantTache}
                onChange={(event) => setIdEtudiantTache(event.target.value)}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                required
                disabled={actionEnCours}
              >
                <option value="">Choisir un membre de l’équipe</option>
                {projetSelectionne.membres.map((membre) => <option key={membre.idEtudiant} value={membre.idEtudiant}>{membre.nom}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">Échéance (facultative)
              <Champ className="mt-1" type="date" value={echeanceTache} onChange={(event) => setEcheanceTache(event.target.value)} disabled={actionEnCours} />
            </label>
            <div className="flex justify-end gap-2">
              <Bouton type="button" variante="secondaire" disabled={actionEnCours} onClick={() => setFormulaireOuvert(null)}>Annuler</Bouton>
              <Bouton type="submit" chargement={actionEnCours}><Plus className="size-4" aria-hidden="true" /> Créer la tâche</Bouton>
            </div>
          </form>}
        </section>
      </div>}
      {modeMaquette && <p className="text-xs text-slate-500">Les modifications sont locales et fictives, sans persistance serveur.</p>}
    </div>
  )
}
