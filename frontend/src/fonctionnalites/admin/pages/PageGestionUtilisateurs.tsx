import { useCallback, useEffect, useState } from 'react'
import { Plus, RefreshCw, UserCheck, UserCog, UserRoundX, UsersRound, X } from 'lucide-react'
import { BadgeEtat } from '@/composants/ui/BadgeEtat'
import { Bouton } from '@/composants/ui/Bouton'
import { Carte } from '@/composants/ui/Carte'
import { CarteStat } from '@/composants/ui/CarteStat'
import { Champ } from '@/composants/ui/Champ'
import { IndicateurChargement } from '@/composants/ui/IndicateurChargement'
import { Tableau } from '@/composants/ui/Tableau'
import { environnement } from '@/config/environnement'
import {
  changerEtatUtilisateurAdmin,
  creerUtilisateurAdmin,
  creerCompteMaquette,
  modifierCompteMaquette,
  modifierEtudiantAdmin,
  obtenirComptesMaquette,
  obtenirEtudiantsAdmin,
  obtenirUtilisateursAdmin,
  supprimerEtudiantAdmin,
} from '../api/admin.api'
import type {
  CompteMaquette,
  EntreeEtudiantAdmin,
  EtudiantAdmin,
  RoleMaquette,
  RoleUtilisateurAdmin,
  UtilisateurAdmin,
} from '../types'

const ROLES: { valeur: RoleMaquette; libelle: string }[] = [
  { valeur: 'ADMINISTRATEUR', libelle: 'Administrateur' },
  { valeur: 'DIRECTION', libelle: 'Direction' },
  { valeur: 'RESPONSABLE_PARTENARIAT', libelle: 'Responsable partenariat' },
  { valeur: 'ENSEIGNANT', libelle: 'Enseignant' },
  { valeur: 'ETUDIANT', libelle: 'Étudiant' },
  { valeur: 'PARTENAIRE_EXTERNE', libelle: 'Partenaire externe' },
  { valeur: 'OBSERVATEUR', libelle: 'Observateur' },
]

const ROLES_BACKEND: { valeur: RoleUtilisateurAdmin; libelle: string }[] = [
  { valeur: 'ADMIN', libelle: 'Administrateur' },
  { valeur: 'PARTENAIRE', libelle: 'Partenaire' },
  { valeur: 'ETUDIANT', libelle: 'Étudiant' },
]

export default function PageGestionUtilisateurs() {
  const [comptes, setComptes] = useState<CompteMaquette[]>([])
  const [utilisateurs, setUtilisateurs] = useState<UtilisateurAdmin[]>([])
  const [etudiants, setEtudiants] = useState<EtudiantAdmin[]>([])
  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<RoleMaquette>('ETUDIANT')
  const [motDePasse, setMotDePasse] = useState('')
  const [formulaireAdminOuvert, setFormulaireAdminOuvert] = useState(false)
  const [etudiantEdite, setEtudiantEdite] = useState<EtudiantAdmin | null>(null)
  const [formulaireEtudiant, setFormulaireEtudiant] = useState<EntreeEtudiantAdmin | null>(null)
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const modeMaquette = environnement.modeMaquette

  const charger = useCallback(async () => {
    setChargement(true)
    setErreur(null)
    try {
      if (modeMaquette) setComptes(await obtenirComptesMaquette())
      else {
        const [comptesBackend, profilsEtudiants] = await Promise.all([
          obtenirUtilisateursAdmin(),
          obtenirEtudiantsAdmin(),
        ])
        setUtilisateurs(comptesBackend)
        setEtudiants(profilsEtudiants)
      }
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.')
    } finally {
      setChargement(false)
    }
  }, [modeMaquette])

  useEffect(() => {
    let actif = true
    async function chargerInitialement() {
      try {
        if (modeMaquette) {
          const donnees = await obtenirComptesMaquette()
          if (actif) setComptes(donnees)
        } else {
          const [comptesBackend, profilsEtudiants] = await Promise.all([
            obtenirUtilisateursAdmin(),
            obtenirEtudiantsAdmin(),
          ])
          if (actif) {
            setUtilisateurs(comptesBackend)
            setEtudiants(profilsEtudiants)
          }
        }
      } catch (cause) {
        if (actif) setErreur(cause instanceof Error ? cause.message : 'Chargement impossible.')
      } finally {
        if (actif) setChargement(false)
      }
    }
    void chargerInitialement()
    return () => { actif = false }
  }, [modeMaquette])

  async function ajouterCompte(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setEnvoi(true)
    setErreur(null)
    setSucces(null)
    try {
      if (modeMaquette) {
        const compte = await creerCompteMaquette({ nom: nom.trim(), email: email.trim(), role })
        setComptes((courants) => [...courants, compte])
        setSucces('Compte ajouté à la maquette.')
      } else {
        const compte = await creerUtilisateurAdmin({
          role: 'ADMIN',
          email: email.trim(),
          motDePasse,
          nom: nom.trim(),
          prenom: prenom.trim(),
        })
        setUtilisateurs((courants) => [...courants, compte])
        setSucces('Compte créé dans le backend.')
        setFormulaireAdminOuvert(false)
      }
      setNom('')
      setPrenom('')
      setEmail('')
      setMotDePasse('')
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Création impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  async function changerCompte(id: number, changements: { role?: RoleMaquette; actif?: boolean }) {
    setErreur(null)
    setSucces(null)
    try {
      const compte = await modifierCompteMaquette(id, changements)
      setComptes((courants) => courants.map((element) => element.id === id ? compte : element))
      setSucces('Compte de maquette mis à jour.')
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Mise à jour impossible.')
    }
  }

  async function changerEtatCompteBackend(utilisateur: UtilisateurAdmin) {
    const nouvelEtat = !utilisateur.actif
    if (!nouvelEtat && !window.confirm(
      `Désactiver le compte de ${utilisateur.nomAffiche} ? La personne ne pourra plus se connecter.`,
    )) return
    setEnvoi(true)
    setErreur(null)
    setSucces(null)
    try {
      const misAJour = await changerEtatUtilisateurAdmin(utilisateur.id, nouvelEtat)
      setUtilisateurs((courants) => courants.map((element) =>
        element.id === misAJour.id ? misAJour : element,
      ))
      setSucces(`Compte ${nouvelEtat ? 'activé' : 'désactivé'}.`)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Mise à jour du compte impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  function commencerModification(etudiant: EtudiantAdmin) {
    setEtudiantEdite(etudiant)
    setFormulaireEtudiant({
      nom: etudiant.nom,
      prenom: etudiant.prenom,
      email: etudiant.email,
      filiere: etudiant.filiere,
      niveau: etudiant.niveau,
      bio: etudiant.bio,
    })
    setErreur(null)
    setSucces(null)
  }

  async function enregistrerEtudiant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!etudiantEdite || !formulaireEtudiant) return
    setEnvoi(true)
    setErreur(null)
    setSucces(null)
    try {
      const misAJour = await modifierEtudiantAdmin(etudiantEdite.id, formulaireEtudiant)
      setEtudiants((courants) => courants.map((etudiant) =>
        etudiant.id === misAJour.id ? misAJour : etudiant,
      ))
      setEtudiantEdite(null)
      setFormulaireEtudiant(null)
      setSucces('Profil étudiant modifié.')
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Modification impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  async function supprimerEtudiant(etudiant: EtudiantAdmin) {
    if (!window.confirm(
      `Supprimer le profil de ${etudiant.prenom} ${etudiant.nom} ? Le matricule ${etudiant.numeroMatricule} sera libéré.`,
    )) return
    setEnvoi(true)
    setErreur(null)
    setSucces(null)
    try {
      await supprimerEtudiantAdmin(etudiant.id)
      setEtudiants((courants) => courants.filter((element) => element.id !== etudiant.id))
      setUtilisateurs((courants) => courants.filter((element) => element.idEtudiant !== etudiant.id))
      if (etudiantEdite?.id === etudiant.id) {
        setEtudiantEdite(null)
        setFormulaireEtudiant(null)
      }
      setSucces(`Le profil de ${etudiant.prenom} ${etudiant.nom} a été supprimé.`)
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'Suppression impossible.')
    } finally {
      setEnvoi(false)
    }
  }

  const comptesActifs = comptes.filter((compte) => compte.actif).length
  const comptesDesactives = comptes.length - comptesActifs
  const administrateurs = comptes.filter((compte) => compte.role === 'ADMINISTRATEUR').length
  const comptesBackendActifs = utilisateurs.filter((utilisateur) => utilisateur.actif).length
  const administrateursBackend = utilisateurs.filter((utilisateur) => utilisateur.role === 'ADMIN').length

  const colonnesMaquette = [
    { libelle: 'Utilisateur', rendu: (compte: CompteMaquette) => <div><p className="font-medium text-slate-900">{compte.nom}</p><p className="text-xs text-slate-500">{compte.email}</p></div> },
    {
      libelle: 'Rôle (maquette)',
      rendu: (compte: CompteMaquette) => <select aria-label={`Rôle de ${compte.nom}`} value={compte.role} onChange={(event) => void changerCompte(compte.id, { role: event.target.value as RoleMaquette })} className="min-h-9 max-w-56 rounded-lg border border-slate-300 bg-white px-2 text-sm"><option value="ADMINISTRATEUR">Administrateur</option><option value="DIRECTION">Direction</option><option value="RESPONSABLE_PARTENARIAT">Responsable partenariat</option><option value="ENSEIGNANT">Enseignant</option><option value="ETUDIANT">Étudiant</option><option value="PARTENAIRE_EXTERNE">Partenaire externe</option><option value="OBSERVATEUR">Observateur</option></select>,
    },
    { libelle: 'Compte', rendu: (compte: CompteMaquette) => <BadgeEtat couleur={compte.actif ? 'vert' : 'gris'}>{compte.actif ? 'Actif' : 'Désactivé'}</BadgeEtat> },
    { libelle: 'Action (maquette)', rendu: (compte: CompteMaquette) => <Bouton taille="petit" variante={compte.actif ? 'secondaire' : 'primaire'} onClick={() => void changerCompte(compte.id, { actif: !compte.actif })}><UserRoundX className="size-4" aria-hidden="true" />{compte.actif ? 'Désactiver' : 'Réactiver'}</Bouton> },
  ] as const

  const colonnesEtudiants = [
    { libelle: 'Étudiant', rendu: (etudiant: EtudiantAdmin) => <div><p className="font-medium text-slate-900">{etudiant.prenom} {etudiant.nom}</p><p className="text-xs text-slate-500">{etudiant.numeroMatricule}</p></div> },
    { libelle: 'Contact', rendu: (etudiant: EtudiantAdmin) => <div><p>{etudiant.email}</p><p className="text-xs text-slate-500">{[etudiant.filiere, etudiant.niveau].filter(Boolean).join(' · ') || 'Formation non renseignée'}</p></div> },
    { libelle: 'CV', rendu: (etudiant: EtudiantAdmin) => <BadgeEtat couleur={etudiant.cvDepose ? 'vert' : 'gris'}>{etudiant.cvDepose ? 'Déposé' : 'Absent'}</BadgeEtat> },
    { libelle: 'Actions', rendu: (etudiant: EtudiantAdmin) => <div className="flex flex-wrap gap-2"><Bouton taille="petit" variante="secondaire" disabled={envoi} onClick={() => commencerModification(etudiant)}>Modifier</Bouton><Bouton taille="petit" variante="fantome" disabled={envoi} onClick={() => void supprimerEtudiant(etudiant)}><UserRoundX className="size-4" aria-hidden="true" /> Supprimer</Bouton></div> },
  ] as const

  const colonnesUtilisateurs = [
    { libelle: 'Utilisateur', rendu: (utilisateur: UtilisateurAdmin) => <div><p className="font-medium text-slate-900">{utilisateur.nomAffiche}</p><p className="text-xs text-slate-500">{utilisateur.email}{utilisateur.numeroMatricule ? ` · ${utilisateur.numeroMatricule}` : ''}</p></div> },
    { libelle: 'Rôle', rendu: (utilisateur: UtilisateurAdmin) => <BadgeEtat couleur={utilisateur.role === 'ADMIN' ? 'violet' : utilisateur.role === 'PARTENAIRE' ? 'bleu' : 'vert'}>{ROLES_BACKEND.find((option) => option.valeur === utilisateur.role)?.libelle ?? utilisateur.role}</BadgeEtat> },
    { libelle: 'État', rendu: (utilisateur: UtilisateurAdmin) => <BadgeEtat couleur={utilisateur.actif ? 'vert' : 'gris'}>{utilisateur.actif ? 'Actif' : 'Désactivé'}</BadgeEtat> },
    { libelle: 'Actions', rendu: (utilisateur: UtilisateurAdmin) => <div className="flex flex-wrap gap-2">{utilisateur.idEtudiant !== null && (() => {
      const profil = etudiants.find((etudiant) => etudiant.id === utilisateur.idEtudiant)
      return profil ? <><Bouton taille="petit" variante="secondaire" disabled={envoi} onClick={() => commencerModification(profil)}>Modifier profil</Bouton><Bouton taille="petit" variante="fantome" disabled={envoi} onClick={() => void supprimerEtudiant(profil)}>Supprimer profil</Bouton></> : null
    })()}<Bouton taille="petit" variante={utilisateur.actif ? 'secondaire' : 'primaire'} disabled={envoi} onClick={() => void changerEtatCompteBackend(utilisateur)}><UserRoundX className="size-4" aria-hidden="true" />{utilisateur.actif ? 'Désactiver' : 'Activer'}</Bouton></div> },
  ] as const

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {modeMaquette && <span className="mb-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">Mode maquette · données fictives</span>}
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Utilisateurs et rôles</h1>
          <p className="mt-1 text-sm text-slate-500">{modeMaquette ? 'Écran de démonstration des opérations d’administration.' : 'Gestion des comptes et des profils associés.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!modeMaquette && <Bouton onClick={() => { setErreur(null); setFormulaireAdminOuvert(true) }}>
            <Plus className="size-4" aria-hidden="true" /> Créer un administrateur
          </Bouton>}
          <Bouton variante="secondaire" chargement={chargement} onClick={() => void charger()}>
            <RefreshCw className="size-4" aria-hidden="true" /> Actualiser
          </Bouton>
        </div>
      </div>
      {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
      {succes && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{succes}</p>}
      {modeMaquette ? <>
        <section aria-label="Indicateurs des utilisateurs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <CarteStat libelle="Comptes" valeur={comptes.length} Icone={UsersRound} />
          <CarteStat libelle="Comptes actifs" valeur={comptesActifs} Icone={UserCheck} accent="bg-emerald-50 text-emerald-600" />
          <CarteStat libelle="Comptes désactivés" valeur={comptesDesactives} Icone={UserRoundX} accent="bg-slate-100 text-slate-600" />
          <CarteStat libelle="Administrateurs" valeur={administrateurs} Icone={UserCog} accent="bg-violet-50 text-violet-600" />
        </section>
        <Carte>
          <h2 className="font-semibold text-slate-900">Créer un compte (maquette)</h2>
          <form className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" onSubmit={(event) => void ajouterCompte(event)}>
            <Champ aria-label="Nom" value={nom} onChange={(event) => setNom(event.target.value)} placeholder="Nom complet" required />
            <Champ aria-label="Adresse email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Adresse email" required />
            <select aria-label="Rôle du compte" value={role} onChange={(event) => setRole(event.target.value as RoleMaquette)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">{ROLES.map((option) => <option key={option.valeur} value={option.valeur}>{option.libelle}</option>)}</select>
            <Bouton type="submit" chargement={envoi}><Plus className="size-4" aria-hidden="true" /> Créer</Bouton>
          </form>
        </Carte>
        {chargement ? <IndicateurChargement texte="Chargement des comptes…" className="py-12" /> : <Tableau donnees={comptes} colonnes={colonnesMaquette} cle={(compte) => String(compte.id)} vide="Aucun compte." />}
        <p className="text-xs text-slate-500">Création, rôles, désactivation et comptes sont fictifs et volatils. Les rôles ne correspondent pas à des rôles gérés par le backend.</p>
      </> : <>
        {formulaireAdminOuvert && <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !envoi) setFormulaireAdminOuvert(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-formulaire-admin"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="titre-formulaire-admin" className="text-lg font-semibold text-slate-900">Créer un compte administrateur</h2>
                <p className="mt-1 text-sm text-slate-500">Ce compte recevra le rôle backend ADMIN.</p>
              </div>
              <Bouton
                variante="fantome"
                taille="petit"
                aria-label="Fermer le formulaire"
                disabled={envoi}
                onClick={() => setFormulaireAdminOuvert(false)}
              >
                <X className="size-4" aria-hidden="true" />
              </Bouton>
            </div>
            {erreur && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{erreur}</p>}
            <form className="mt-5 space-y-4" onSubmit={(event) => void ajouterCompte(event)}>
              <Champ aria-label="Nom" autoComplete="family-name" value={nom} onChange={(event) => setNom(event.target.value)} placeholder="Nom" required disabled={envoi} />
              <Champ aria-label="Prénom" autoComplete="given-name" value={prenom} onChange={(event) => setPrenom(event.target.value)} placeholder="Prénom" required disabled={envoi} />
              <Champ aria-label="Adresse email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Adresse email" required disabled={envoi} />
              <Champ aria-label="Mot de passe initial" type="password" autoComplete="new-password" minLength={6} value={motDePasse} onChange={(event) => setMotDePasse(event.target.value)} placeholder="Mot de passe initial (6 caractères minimum)" required disabled={envoi} />
              <p className="text-xs text-slate-500">Le mot de passe sera haché par le backend. Le rôle ne peut pas être modifié après création.</p>
              <div className="flex justify-end gap-2">
                <Bouton type="button" variante="secondaire" disabled={envoi} onClick={() => setFormulaireAdminOuvert(false)}>Annuler</Bouton>
                <Bouton type="submit" chargement={envoi}><Plus className="size-4" aria-hidden="true" /> Créer l’administrateur</Bouton>
              </div>
            </form>
          </section>
        </div>}
        <section aria-label="Indicateurs des utilisateurs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <CarteStat libelle="Comptes" valeur={utilisateurs.length} Icone={UsersRound} />
          <CarteStat libelle="Comptes actifs" valeur={comptesBackendActifs} Icone={UserCheck} accent="bg-emerald-50 text-emerald-600" />
          <CarteStat libelle="Administrateurs" valeur={administrateursBackend} Icone={UserCog} accent="bg-violet-50 text-violet-600" />
        </section>
        {etudiants.length > 0 && <p className="text-sm text-slate-600">Gestion des profils étudiants et CV ci-dessous. Le rôle des comptes est en lecture seule pour éviter de dissocier un compte de son profil métier.</p>}
        {chargement ? <IndicateurChargement texte="Chargement des utilisateurs…" className="py-12" /> : <Tableau donnees={utilisateurs} colonnes={colonnesUtilisateurs} cle={(utilisateur) => String(utilisateur.id)} vide="Aucun compte utilisateur." />}
        {etudiantEdite && formulaireEtudiant && <Carte>
          <h2 className="font-semibold text-slate-900">Modifier le profil de {etudiantEdite.prenom} {etudiantEdite.nom}</h2>
          <form className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => void enregistrerEtudiant(event)}>
            <Champ aria-label="Nom" value={formulaireEtudiant.nom} onChange={(event) => setFormulaireEtudiant({ ...formulaireEtudiant, nom: event.target.value })} required disabled={envoi} />
            <Champ aria-label="Prénom" value={formulaireEtudiant.prenom} onChange={(event) => setFormulaireEtudiant({ ...formulaireEtudiant, prenom: event.target.value })} required disabled={envoi} />
            <Champ aria-label="Adresse email" type="email" value={formulaireEtudiant.email} onChange={(event) => setFormulaireEtudiant({ ...formulaireEtudiant, email: event.target.value })} required disabled={envoi} />
            <Champ aria-label="Filière" value={formulaireEtudiant.filiere ?? ''} onChange={(event) => setFormulaireEtudiant({ ...formulaireEtudiant, filiere: event.target.value || null })} disabled={envoi} />
            <Champ aria-label="Niveau" value={formulaireEtudiant.niveau ?? ''} onChange={(event) => setFormulaireEtudiant({ ...formulaireEtudiant, niveau: event.target.value || null })} disabled={envoi} />
            <Champ aria-label="Biographie" value={formulaireEtudiant.bio ?? ''} onChange={(event) => setFormulaireEtudiant({ ...formulaireEtudiant, bio: event.target.value || null })} disabled={envoi} />
            <div className="flex gap-2 sm:col-span-2 xl:col-span-3">
              <Bouton type="submit" chargement={envoi}>Enregistrer</Bouton>
              <Bouton type="button" variante="secondaire" disabled={envoi} onClick={() => { setEtudiantEdite(null); setFormulaireEtudiant(null) }}>Annuler</Bouton>
            </div>
          </form>
        </Carte>}
        <h2 className="font-semibold text-slate-900">Profils étudiants</h2>
        {!chargement && <Tableau donnees={etudiants} colonnes={colonnesEtudiants} cle={(etudiant) => String(etudiant.id)} vide="Aucun profil étudiant." />}
        <p className="text-xs text-slate-500">Les profils étudiants peuvent être modifiés ou supprimés. Supprimer un profil supprime également son compte étudiant et libère son matricule. Les rôles backend disponibles sont ADMIN, PARTENAIRE et ETUDIANT.</p>
      </>}
    </div>
  )
}
