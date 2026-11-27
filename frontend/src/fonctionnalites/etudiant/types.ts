/**
 * Types de l'espace étudiant, alignés sur les DTO du backend Spring Boot
 * (voir docs/API.md §5 à §13).
 */

export interface CompetenceEtudiant {
  id: number
  nom: string
}

export interface EtudiantProfil {
  id: number
  numeroMatricule: string
  nom: string
  prenom: string
  email: string
  filiere: string | null
  niveau: string | null
  bio: string | null
  cvDepose: boolean
  competences: CompetenceEtudiant[]
  idUtilisateur: number | null
}

export interface EtudiantMiseAJour {
  nom: string
  prenom: string
  email: string
  filiere: string
  niveau: string
  bio: string
}

export interface ResultatDepotCv {
  nomFichier: string
  competencesDetectees: CompetenceEtudiant[]
  competencesEtudiant: CompetenceEtudiant[]
}

/** Projet ou offre proposé par le matching (RG4), avec son score. */
export interface Correspondance {
  id: number
  titre: string
  type: string
  score: number
  competencesCommunes: string[]
  competencesManquantes: string[]
}

export type StatutProjet = 'EN_ATTENTE' | 'EN_COURS' | 'TERMINE' | 'REJETE'
export type TypeProjet = 'PROJET' | 'STAGE' | 'ALTERNANCE'
export type TypeOffre = 'PROJET' | 'STAGE'
export type StatutTache = 'A_FAIRE' | 'EN_COURS' | 'TERMINE'
export type StatutConnexion = 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE'

export interface Responsable {
  id: number
  nom: string
  email: string | null
  zoneDeResponsabilite: string | null
}

export interface Projet {
  id: number
  titre: string
  description: string | null
  type: TypeProjet
  idPartenaire: number
  nomPartenaire: string
  statut: StatutProjet
  tauxAvancement: number
  dateDebut: string | null
  dateFin: string | null
  dateCloture: string | null
  competencesRequises: CompetenceEtudiant[]
  responsable: Responsable | null
  idEquipe: number | null
}

export interface Offre {
  id: number
  idPartenaire: number
  nomPartenaire: string
  titre: string
  description: string | null
  type: TypeOffre
  datePublication: string
  competencesRequises: CompetenceEtudiant[]
}

export interface MembreEquipe {
  idEtudiant: number
  numeroMatricule: string
  nom: string
  prenom: string
  role: string | null
}

export interface Equipe {
  id: number
  nomEquipe: string
  idProjet: number
  titreProjet: string
  dateCreation: string
  membres: MembreEquipe[]
}

export interface Tache {
  id: number
  idProjet: number
  titreProjet: string
  idEtudiant: number | null
  nomEtudiant: string | null
  titre: string
  description: string | null
  statut: StatutTache
  dateEcheance: string | null
  enRetard: boolean
}

export interface Contact {
  idUtilisateur: number
  nomAffiche: string
  role: 'ADMIN' | 'PARTENAIRE' | 'ETUDIANT'
}

export interface MessageEtudiant {
  id: number
  expediteurId: number
  expediteurNom: string
  destinataireId: number
  destinataireNom: string
  contenu: string
  dateEnvoi: string
  lu: boolean
}

export interface Auteur {
  idEtudiant: number
  nom: string
  prenom: string
  filiere: string | null
}

export interface Publication {
  id: number
  auteur: Auteur
  contenu: string
  datePublication: string
  nombreCommentaires: number
}

export interface Commentaire {
  id: number
  idPublication: number
  auteur: Auteur
  contenu: string
  dateCommentaire: string
}

export interface ConnexionSociale {
  id: number
  demandeur: Auteur
  destinataire: Auteur
  statut: StatutConnexion
  dateDemande: string
}

export interface ProfilPublic {
  idEtudiant: number
  nom: string
  prenom: string
  filiere: string | null
  niveau: string | null
  bio: string | null
  competences: CompetenceEtudiant[]
  nombreConnexions: number
  statutConnexionAvecMoi: StatutConnexion | null
}

export const LIBELLES_STATUT_TACHE: Record<StatutTache, string> = {
  A_FAIRE: 'À faire',
  EN_COURS: 'En cours',
  TERMINE: 'Terminé',
}

export const LIBELLES_STATUT_PROJET: Record<StatutProjet, string> = {
  EN_ATTENTE: 'En attente',
  EN_COURS: 'En cours',
  TERMINE: 'Terminé',
  REJETE: 'Rejeté',
}

export const LIBELLES_TYPE: Record<string, string> = {
  PROJET: 'Projet',
  STAGE: 'Stage',
  ALTERNANCE: 'Alternance',
}
