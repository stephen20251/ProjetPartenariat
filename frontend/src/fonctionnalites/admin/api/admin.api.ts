import { environnement } from '@/config/environnement'
import { appelerApi } from '@/lib/api'
import {
  alertesMaquette,
  etudiantsMaquette,
  indicateursMaquette,
  partenairesMaquette,
  projetsParPartenaireMaquette,
  projetsSuiviMaquette,
  responsablesMaquette,
  tachesMaquette,
  comptesMaquette,
} from './donnees-maquette'
import type {
  AlerteAdmin,
  IndicateursAdmin,
  PartenaireAdmin,
  ProjetPartenaireAdmin,
  ProjetSuiviAdmin,
  TacheAdmin,
  CompteMaquette,
  RoleMaquette,
  ResultatVerificationAlertesAdmin,
  EntreePartenaireAdmin,
  ContratAdmin,
  EntreeContratAdmin,
  EntreeEtudiantAdmin,
  EntreeTacheAdmin,
  EquipeProjetAdmin,
  EtudiantAdmin,
  CreationUtilisateurAdmin,
  MembreEquipeAdmin,
  ResponsableAdmin,
  UtilisateurAdmin,
} from '../types'

interface ProjetApi {
  id: number
  titre: string
  nomPartenaire: string
  statut: ProjetSuiviAdmin['statut']
  tauxAvancement: number
  responsable: Pick<ResponsableAdmin, 'id' | 'nom'> | null
  idEquipe: number | null
}

interface EquipeApi {
  id: number
  idProjet: number
  nomEquipe: string
  membres: MembreEquipeApi[]
}

interface MembreEquipeApi {
  idEtudiant: number
  nom: string
  prenom: string
  role: string | null
}

interface TacheApi {
  id: number
  idProjet: number
  titreProjet: string
  titre: string
  idEtudiant: number | null
  nomEtudiant: string | null
  statut: TacheAdmin['statut']
  dateEcheance: string | null
}

function exigerModeMaquette(): void {
  if (!environnement.modeMaquette) {
    throw new Error('Cette opération est réservée au mode maquette.')
  }
}

function attendreMaquette(): Promise<void> {
  return new Promise((resoudre) => setTimeout(resoudre, 250))
}

export async function obtenirIndicateursAdmin(): Promise<IndicateursAdmin> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return { ...indicateursMaquette }
  }

  return appelerApi<IndicateursAdmin>('/admin/dashboard')
}

export async function obtenirProjetsParPartenaire(): Promise<ProjetPartenaireAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return projetsParPartenaireMaquette.map((partenaire) => ({ ...partenaire }))
  }

  return appelerApi<ProjetPartenaireAdmin[]>('/admin/dashboard/projets-par-partenaire')
}

export async function obtenirAlertesAdmin(): Promise<AlerteAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return alertesMaquette
      .filter((alerte) => !alerte.archivee)
      .map((alerte) => ({ ...alerte }))
  }

  return appelerApi<AlerteAdmin[]>('/admin/alertes')
}

export async function traiterAlerteAdmin(id: number): Promise<AlerteAdmin> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    const alerte = alertesMaquette.find((element) => element.id === id)
    if (!alerte) throw new Error('Alerte introuvable dans la maquette.')
    alerte.traitee = true
    alerte.dateTraitement = new Date().toISOString()
    return { ...alerte }
  }

  return appelerApi<AlerteAdmin>(`/admin/alertes/${id}/traiter`, { method: 'PATCH' })
}

export async function verifierAlertesAdmin(): Promise<ResultatVerificationAlertesAdmin> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return { alertesCreees: 0 }
  }

  return appelerApi<ResultatVerificationAlertesAdmin>('/admin/alertes/verifier', { method: 'POST' })
}

export async function marquerAlerteLue(id: number): Promise<AlerteAdmin> {
  exigerModeMaquette()
  const alerte = alertesMaquette.find((element) => element.id === id)
  if (!alerte) throw new Error('Alerte introuvable dans la maquette.')
  alerte.lue = true
  return { ...alerte }
}

export async function archiverAlerteMaquette(id: number): Promise<void> {
  exigerModeMaquette()
  const alerte = alertesMaquette.find((element) => element.id === id)
  if (!alerte) throw new Error('Alerte introuvable dans la maquette.')
  alerte.archivee = true
}

export async function obtenirPartenairesAdmin(): Promise<PartenaireAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return partenairesMaquette.map((partenaire) => ({ ...partenaire }))
  }

  return appelerApi<PartenaireAdmin[]>('/partenaires')
}

export async function creerPartenaireAdmin(entree: EntreePartenaireAdmin): Promise<PartenaireAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La création de partenaire n’est pas disponible dans cette maquette.')
  }

  return appelerApi<PartenaireAdmin>('/partenaires', {
    method: 'POST',
    body: JSON.stringify(entree),
  })
}

export async function modifierPartenaireAdmin(
  id: number,
  entree: EntreePartenaireAdmin,
): Promise<PartenaireAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La modification de partenaire n’est pas disponible dans cette maquette.')
  }

  return appelerApi<PartenaireAdmin>(`/partenaires/${id}`, {
    method: 'PUT',
    body: JSON.stringify(entree),
  })
}

export async function supprimerPartenaireAdmin(id: number): Promise<void> {
  if (environnement.modeMaquette) {
    throw new Error('La suppression réelle de partenaire n’est pas disponible en mode maquette.')
  }

  await appelerApi<void>(`/partenaires/${id}`, { method: 'DELETE' })
}

export async function obtenirContratsAdmin(): Promise<ContratAdmin[]> {
  if (environnement.modeMaquette) return []

  return appelerApi<ContratAdmin[]>('/contrats')
}

export async function creerContratAdmin(entree: EntreeContratAdmin): Promise<ContratAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La création de convention n’est pas disponible dans cette maquette.')
  }

  return appelerApi<ContratAdmin>('/contrats', {
    method: 'POST',
    body: JSON.stringify(entree),
  })
}

export async function modifierContratAdmin(
  id: number,
  entree: EntreeContratAdmin,
): Promise<ContratAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La modification de convention n’est pas disponible dans cette maquette.')
  }

  return appelerApi<ContratAdmin>(`/contrats/${id}`, {
    method: 'PUT',
    body: JSON.stringify(entree),
  })
}

export async function accepterRenouvellementContratAdmin(
  id: number,
  nouvelleDateFin: string,
): Promise<ContratAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('Le renouvellement de convention n’est pas disponible dans cette maquette.')
  }

  return appelerApi<ContratAdmin>(`/contrats/${id}/renouvellement/accepter`, {
    method: 'PATCH',
    body: JSON.stringify({ nouvelleDateFin }),
  })
}

export async function refuserRenouvellementContratAdmin(id: number): Promise<ContratAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('Le renouvellement de convention n’est pas disponible dans cette maquette.')
  }

  return appelerApi<ContratAdmin>(`/contrats/${id}/renouvellement/refuser`, { method: 'PATCH' })
}

/** Actions de compte simulées pour la maquette, sans persistance serveur. */
export async function changerEtatCompteMaquette(
  id: number,
  etatCompte: PartenaireAdmin['etatCompte'],
): Promise<PartenaireAdmin> {
  exigerModeMaquette()
  const partenaire = partenairesMaquette.find((element) => element.id === id)
  if (!partenaire) throw new Error('Partenaire introuvable dans la maquette.')
  partenaire.etatCompte = etatCompte
  return { ...partenaire }
}

function convertirMembre(membre: MembreEquipeApi): MembreEquipeAdmin {
  return {
    idEtudiant: membre.idEtudiant,
    nom: `${membre.prenom} ${membre.nom}`,
    role: membre.role,
  }
}

function convertirProjet(
  projet: ProjetApi,
  equipe: EquipeApi | undefined,
): ProjetSuiviAdmin {
  return {
    id: projet.id,
    titre: projet.titre,
    partenaire: projet.nomPartenaire,
    statut: projet.statut,
    avancement: projet.tauxAvancement,
    responsable: projet.responsable?.nom ?? null,
    responsableId: projet.responsable?.id ?? null,
    equipe: equipe?.nomEquipe ?? null,
    idEquipe: equipe?.id ?? null,
    membres: equipe?.membres.map(convertirMembre) ?? [],
  }
}

function convertirTache(tache: TacheApi): TacheAdmin {
  return {
    id: tache.id,
    idProjet: tache.idProjet,
    titreProjet: tache.titreProjet,
    titre: tache.titre,
    idEtudiant: tache.idEtudiant,
    nomEtudiant: tache.nomEtudiant,
    statut: tache.statut,
    dateEcheance: tache.dateEcheance,
  }
}

function convertirEquipe(equipe: EquipeApi): EquipeProjetAdmin {
  return {
    id: equipe.id,
    idProjet: equipe.idProjet,
    nomEquipe: equipe.nomEquipe,
    membres: equipe.membres.map(convertirMembre),
  }
}

function copierEquipeMaquette(projet: ProjetSuiviAdmin): EquipeProjetAdmin {
  if (!projet.idEquipe || !projet.equipe) {
    throw new Error('Aucune équipe n’est associée à ce projet.')
  }
  return {
    id: projet.idEquipe,
    idProjet: projet.id,
    nomEquipe: projet.equipe,
    membres: projet.membres.map((membre) => ({ ...membre })),
  }
}

export async function obtenirProjetsSuivi(): Promise<ProjetSuiviAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return projetsSuiviMaquette.map((projet) => ({
      ...projet,
      membres: projet.membres.map((membre) => ({ ...membre })),
    }))
  }

  const [projets, equipes] = await Promise.all([
    appelerApi<ProjetApi[]>('/projets'),
    appelerApi<EquipeApi[]>('/equipes'),
  ])
  const equipesParProjet = new Map(equipes.map((equipe) => [equipe.idProjet, equipe]))
  return projets.map((projet) =>
    convertirProjet(projet, equipesParProjet.get(projet.id)),
  )
}

export type ActionCycleProjetAdmin = 'valider' | 'rejeter' | 'cloturer'

export async function changerCycleProjetAdmin(
  idProjet: number,
  action: ActionCycleProjetAdmin,
  motif?: string,
): Promise<Pick<ProjetSuiviAdmin, 'statut' | 'avancement'>> {
  if (!environnement.modeMaquette) {
    const projet = await appelerApi<ProjetApi>(`/projets/${idProjet}/${action}`, {
      method: 'PATCH',
      ...(action === 'rejeter' ? { body: JSON.stringify({ motif }) } : {}),
    })
    return { statut: projet.statut, avancement: projet.tauxAvancement }
  }

  const projet = projetsSuiviMaquette.find((element) => element.id === idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  if (action === 'valider' && projet.statut !== 'EN_ATTENTE') {
    throw new Error('Seule une proposition en attente peut être validée.')
  }
  if (action === 'rejeter' && projet.statut !== 'EN_ATTENTE') {
    throw new Error('Seule une proposition en attente peut être rejetée.')
  }
  if (action === 'cloturer' && projet.statut !== 'EN_COURS') {
    throw new Error('Seul un projet en cours peut être clôturé.')
  }
  projet.statut = action === 'valider'
    ? 'EN_COURS'
    : action === 'rejeter'
      ? 'REJETE'
      : 'TERMINE'
  if (action === 'cloturer') projet.avancement = 100
  return { statut: projet.statut, avancement: projet.avancement }
}

export async function obtenirEtudiantsAdmin(): Promise<EtudiantAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return etudiantsMaquette.map((etudiant) => ({ ...etudiant }))
  }
  return appelerApi<EtudiantAdmin[]>('/etudiants')
}

export async function modifierEtudiantAdmin(
  id: number,
  entree: EntreeEtudiantAdmin,
): Promise<EtudiantAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La modification persistante des étudiants n’est pas disponible en mode maquette.')
  }
  return appelerApi<EtudiantAdmin>(`/etudiants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(entree),
  })
}

export async function supprimerEtudiantAdmin(id: number): Promise<void> {
  if (environnement.modeMaquette) {
    throw new Error('La suppression persistante des étudiants n’est pas disponible en mode maquette.')
  }
  await appelerApi<void>(`/etudiants/${id}`, { method: 'DELETE' })
}

export async function obtenirUtilisateursAdmin(): Promise<UtilisateurAdmin[]> {
  if (environnement.modeMaquette) {
    throw new Error('La consultation des comptes backend n’est pas disponible en mode maquette.')
  }
  return appelerApi<UtilisateurAdmin[]>('/admin/utilisateurs')
}

export async function creerUtilisateurAdmin(
  entree: CreationUtilisateurAdmin,
): Promise<UtilisateurAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La création de comptes backend n’est pas disponible en mode maquette.')
  }
  return appelerApi<UtilisateurAdmin>('/admin/utilisateurs', {
    method: 'POST',
    body: JSON.stringify(entree),
  })
}

export async function changerEtatUtilisateurAdmin(
  id: number,
  actif: boolean,
): Promise<UtilisateurAdmin> {
  if (environnement.modeMaquette) {
    throw new Error('La gestion des comptes backend n’est pas disponible en mode maquette.')
  }
  return appelerApi<UtilisateurAdmin>(`/admin/utilisateurs/${id}/actif`, {
    method: 'PATCH',
    body: JSON.stringify({ actif }),
  })
}

export async function obtenirResponsablesAdmin(): Promise<ResponsableAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return responsablesMaquette.map((responsable) => ({ ...responsable }))
  }
  return appelerApi<ResponsableAdmin[]>('/admin/responsables')
}

export async function obtenirTachesAdmin(idProjet: number): Promise<TacheAdmin[]> {
  if (environnement.modeMaquette) {
    await attendreMaquette()
    return tachesMaquette
      .filter((tache) => tache.idProjet === idProjet)
      .map((tache) => ({ ...tache }))
  }
  const taches = await appelerApi<TacheApi[]>(
    `/taches?idProjet=${encodeURIComponent(String(idProjet))}`,
  )
  return taches.map(convertirTache)
}

export async function changerStatutTacheAdmin(
  id: number,
  statut: TacheAdmin['statut'],
): Promise<TacheAdmin> {
  if (environnement.modeMaquette) {
    const tache = tachesMaquette.find((element) => element.id === id)
    if (!tache) throw new Error('Tâche introuvable dans la maquette.')
    tache.statut = statut
    return { ...tache }
  }
  const tache = await appelerApi<TacheApi>(`/taches/${id}/statut`, {
    method: 'PATCH',
    body: JSON.stringify({ statut }),
  })
  return convertirTache(tache)
}

export async function creerTacheAdmin(
  nouvelleTache: EntreeTacheAdmin,
): Promise<TacheAdmin> {
  if (!environnement.modeMaquette) {
    return convertirTache(await appelerApi<TacheApi>('/taches', {
      method: 'POST',
      body: JSON.stringify(nouvelleTache),
    }))
  }
  const projet = projetsSuiviMaquette.find((element) => element.id === nouvelleTache.idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  if (projet.statut !== 'EN_COURS') throw new Error('Une tâche ne peut être créée que pour un projet en cours.')
  if (!projet.membres.some((membre) => membre.idEtudiant === nouvelleTache.idEtudiant)) {
    throw new Error('L’étudiant doit appartenir à l’équipe du projet.')
  }
  const etudiant = etudiantsMaquette.find((element) => element.id === nouvelleTache.idEtudiant)
  if (!etudiant) throw new Error('Étudiant introuvable dans la maquette.')
  const tache: TacheAdmin = {
    ...nouvelleTache,
    id: Math.max(0, ...tachesMaquette.map(({ id }) => id)) + 1,
    titreProjet: projet.titre,
    nomEtudiant: `${etudiant.prenom} ${etudiant.nom}`,
  }
  tachesMaquette.push(tache)
  return { ...tache }
}

export async function affecterResponsableAdmin(
  idProjet: number,
  idResponsable: number | null,
): Promise<void> {
  if (!environnement.modeMaquette) {
    const parametre = idResponsable === null
      ? ''
      : `?idResponsable=${encodeURIComponent(String(idResponsable))}`
    await appelerApi<ProjetApi>(`/projets/${idProjet}/responsable${parametre}`, {
      method: 'PATCH',
    })
    return
  }
  const projet = projetsSuiviMaquette.find((element) => element.id === idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  const responsable = idResponsable === null
    ? undefined
    : responsablesMaquette.find((element) => element.id === idResponsable)
  if (idResponsable !== null && !responsable) {
    throw new Error('Responsable introuvable dans la maquette.')
  }
  projet.responsable = responsable?.nom ?? null
  projet.responsableId = responsable?.id ?? null
}

export async function modifierEquipeAdmin(
  idProjet: number,
  idEquipe: number | null,
  nomEquipe: string,
): Promise<EquipeProjetAdmin> {
  if (!environnement.modeMaquette) {
    const equipe = idEquipe === null
      ? await appelerApi<EquipeApi>('/equipes', {
          method: 'POST',
          body: JSON.stringify({ idProjet, nomEquipe }),
        })
      : await appelerApi<EquipeApi>(`/equipes/${idEquipe}`, {
          method: 'PUT',
          body: JSON.stringify({ nomEquipe }),
        })
    return convertirEquipe(equipe)
  }
  const projet = projetsSuiviMaquette.find((element) => element.id === idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  const nomNettoye = nomEquipe.trim()
  if (!nomNettoye) throw new Error('Le nom de l’équipe est obligatoire.')
  if (idEquipe !== projet.idEquipe) throw new Error('Équipe introuvable dans la maquette.')
  if (idEquipe === null) {
    projet.idEquipe = Math.max(0, ...projetsSuiviMaquette.map((element) => element.idEquipe ?? 0)) + 1
  }
  projet.equipe = nomNettoye
  return copierEquipeMaquette(projet)
}

export async function supprimerEquipeAdmin(
  idProjet: number,
  idEquipe: number,
): Promise<void> {
  if (!environnement.modeMaquette) {
    await appelerApi<void>(`/equipes/${idEquipe}`, { method: 'DELETE' })
    return
  }
  const projet = projetsSuiviMaquette.find((element) => element.id === idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  if (projet.idEquipe !== idEquipe) throw new Error('Équipe introuvable dans la maquette.')
  projet.equipe = null
  projet.idEquipe = null
  projet.membres = []
}

export async function ajouterMembreEquipeAdmin(
  idProjet: number,
  idEquipe: number,
  idEtudiant: number,
): Promise<EquipeProjetAdmin> {
  if (!environnement.modeMaquette) {
    const equipe = await appelerApi<EquipeApi>(`/equipes/${idEquipe}/membres`, {
      method: 'POST',
      body: JSON.stringify({ idEtudiant }),
    })
    return convertirEquipe(equipe)
  }
  const projet = projetsSuiviMaquette.find((element) => element.id === idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  if (projet.idEquipe !== idEquipe) throw new Error('Équipe introuvable dans la maquette.')
  const etudiant = etudiantsMaquette.find((element) => element.id === idEtudiant)
  if (!etudiant) throw new Error('Étudiant introuvable dans la maquette.')
  if (!projet.membres.some((membre) => membre.idEtudiant === idEtudiant)) {
    projet.membres.push({
      idEtudiant,
      nom: `${etudiant.prenom} ${etudiant.nom}`,
      role: null,
    })
  }
  return copierEquipeMaquette(projet)
}

export async function retirerMembreEquipeAdmin(
  idProjet: number,
  idEquipe: number,
  idEtudiant: number,
): Promise<EquipeProjetAdmin> {
  if (!environnement.modeMaquette) {
    const equipe = await appelerApi<EquipeApi>(
      `/equipes/${idEquipe}/membres/${idEtudiant}`,
      { method: 'DELETE' },
    )
    return convertirEquipe(equipe)
  }
  const projet = projetsSuiviMaquette.find((element) => element.id === idProjet)
  if (!projet) throw new Error('Projet introuvable dans la maquette.')
  if (projet.idEquipe !== idEquipe) throw new Error('Équipe introuvable dans la maquette.')
  projet.membres = projet.membres.filter((membre) => membre.idEtudiant !== idEtudiant)
  tachesMaquette.forEach((tache) => {
    if (tache.idProjet === idProjet && tache.idEtudiant === idEtudiant) {
      tache.idEtudiant = null
      tache.nomEtudiant = null
    }
  })
  return copierEquipeMaquette(projet)
}

export async function obtenirComptesMaquette(): Promise<CompteMaquette[]> {
  exigerModeMaquette()
  await attendreMaquette()
  return comptesMaquette.map((compte) => ({ ...compte }))
}

export async function modifierCompteMaquette(
  id: number,
  changements: { role?: RoleMaquette; actif?: boolean },
): Promise<CompteMaquette> {
  exigerModeMaquette()
  const compte = comptesMaquette.find((element) => element.id === id)
  if (!compte) throw new Error('Compte introuvable dans la maquette.')
  Object.assign(compte, changements)
  return { ...compte }
}

export async function creerCompteMaquette(
  entree: Omit<CompteMaquette, 'id' | 'actif'>,
): Promise<CompteMaquette> {
  exigerModeMaquette()
  const compte: CompteMaquette = {
    ...entree,
    id: Math.max(0, ...comptesMaquette.map(({ id }) => id)) + 1,
    actif: true,
  }
  comptesMaquette.push(compte)
  return { ...compte }
}
