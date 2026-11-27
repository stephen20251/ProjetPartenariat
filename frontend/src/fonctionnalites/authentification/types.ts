/** Rôles disponibles dans l'application. */
export type Role = 'administrateur' | 'partenaire' | 'etudiant'

/** Route d'accueil correspondant à chaque rôle après authentification. */
export const ACCUEIL_PAR_ROLE: Record<Role, string> = {
  administrateur: '/',
  partenaire: '/espace-partenaire',
  etudiant: '/espace-etudiant',
}

export interface Utilisateur {
  id: string
  nom: string
  email: string
  role: Role
}

/** Session authentifiée (jeton + utilisateur). */
export interface Session {
  jeton: string
  utilisateur: Utilisateur
  /** Date d'expiration Unix en millisecondes pour les sessions de l'API réelle. */
  expireLe?: number
}

/** Identifiants envoyés à la connexion. */
export interface IdentifiantsConnexion {
  identifiant: string
  motDePasse: string
}

/** Champs requis (et facultatifs) pour l'inscription d'un étudiant. */
export interface InscriptionEtudiant {
  numeroMatricule: string
  nom: string
  prenom: string
  email: string
  filiere: string
  niveau: string
  motDePasse: string
}

/** Champs d'inscription partenaire (selon le DTO backend). */
export interface InscriptionPartenaire {
  nomEntreprise: string
  secteur: string
  contactEmail: string
  telephone: string
  adresse: string
  description: string
  motDePasse: string
}