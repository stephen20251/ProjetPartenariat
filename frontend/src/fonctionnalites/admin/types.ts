/** Types locaux au module Admin. Les noms et statuts suivent API.md lorsque disponibles. */
export type StatutProjetAdmin = 'EN_ATTENTE' | 'EN_COURS' | 'TERMINE' | 'REJETE'
export type StatutContratAdmin =
  | 'ACTIF'
  | 'RENOUVELLEMENT_DEMANDE'
  | 'EXPIRE'
  | 'RESILIE'
export type StatutTacheAdmin = 'A_FAIRE' | 'EN_COURS' | 'TERMINE'
export type PrioriteMaquette = 'HAUTE' | 'MOYENNE' | 'BASSE'

export interface IndicateursAdmin {
  totalPartenaires: number
  partenairesActifs: number
  partenairesInactifs: number
  totalEtudiants: number
  etudiantsAvecCV: number
  totalProjets: number
  projetsParStatut: Record<StatutProjetAdmin, number>
  avancementMoyenProjetsEnCours: number
  totalContrats: number
  contratsParStatut: Record<StatutContratAdmin, number>
  contratsExpirantBientot: number
  alertesNonTraitees: number
  totalEquipes: number
  tachesParStatut: Record<StatutTacheAdmin, number>
  tachesEnRetard: number
  propositionsEnAttente: number
}

export interface ProjetPartenaireAdmin {
  idPartenaire: number
  nomPartenaire: string
  statutPartenaire: 'ACTIF' | 'INACTIF'
  nombreProjets: number
  projetsEnCours: number
  projetsTermines: number
  avancementMoyen: number
  noteMoyenne: number | null
}

/** Les champs de priorité, lecture, archivage et responsable sont réservés au mode maquette. */
export interface AlerteAdmin {
  id: number
  idContrat: number
  idPartenaire: number
  nomPartenaire: string
  dateFinContrat: string
  message: string
  dateAlerte: string
  traitee: boolean
  dateTraitement: string | null
  priorite?: PrioriteMaquette
  lue?: boolean
  archivee?: boolean
  responsable?: string | null
}

export interface ResultatVerificationAlertesAdmin {
  alertesCreees: number
}

export interface PartenaireAdmin {
  id: number
  nomEntreprise: string
  secteur: string
  contactEmail: string
  telephone: string | null
  statut: 'ACTIF' | 'INACTIF'
  nombreProjets: number
  etatCompte?: 'VALIDE' | 'EN_ATTENTE' | 'DESACTIVE' | 'ARCHIVE'
  adresse?: string | null
  description?: string | null
  noteMoyenne?: number | null
}

export interface EntreePartenaireAdmin {
  nomEntreprise: string
  secteur: string
  contactEmail: string
  telephone?: string | null
  adresse?: string | null
  description?: string | null
  motDePasse?: string
}

export interface ContratAdmin {
  id: number
  idPartenaire: number
  nomPartenaire: string
  objet: string | null
  dateDebut: string
  dateFin: string
  statut: StatutContratAdmin
  dateDemandeRenouvellement: string | null
  motifRenouvellement: string | null
  joursRestants?: number
}

export interface EntreeContratAdmin {
  idPartenaire: number
  objet: string
  dateDebut: string
  dateFin: string
  statut: StatutContratAdmin
}

export interface MembreEquipeAdmin {
  idEtudiant: number
  nom: string
  role: string | null
}

export interface EquipeProjetAdmin {
  id: number
  idProjet: number
  nomEquipe: string
  membres: MembreEquipeAdmin[]
}

export interface EtudiantAdmin {
  id: number
  numeroMatricule: string
  nom: string
  prenom: string
  email: string
  filiere: string | null
  niveau: string | null
  bio: string | null
  cvDepose: boolean
}

export type RoleUtilisateurAdmin = 'ADMIN' | 'PARTENAIRE' | 'ETUDIANT'

export interface UtilisateurAdmin {
  id: number
  login: string
  email: string
  role: RoleUtilisateurAdmin
  nomAffiche: string | null
  actif: boolean
  dateCreation: string
  idPartenaire: number | null
  idEtudiant: number | null
  numeroMatricule: string | null
}

export interface CreationUtilisateurAdmin {
  role: RoleUtilisateurAdmin
  email: string
  motDePasse: string
  nom?: string
  prenom?: string
  numeroMatricule?: string
  filiere?: string
  niveau?: string
  nomEntreprise?: string
  secteur?: string
  telephone?: string
  adresse?: string
  description?: string
}

export interface EntreeEtudiantAdmin {
  nom: string
  prenom: string
  email: string
  filiere: string | null
  niveau: string | null
  bio: string | null
}

export interface ResponsableAdmin {
  id: number
  nom: string
  email: string | null
  zoneDeResponsabilite: string | null
}

export interface ProjetSuiviAdmin {
  id: number
  titre: string
  partenaire: string
  statut: StatutProjetAdmin
  avancement: number
  responsable: string | null
  responsableId: number | null
  equipe: string | null
  idEquipe: number | null
  membres: MembreEquipeAdmin[]
}

export interface TacheAdmin {
  id: number
  idProjet: number
  titreProjet: string
  titre: string
  idEtudiant: number | null
  nomEtudiant: string | null
  statut: StatutTacheAdmin
  dateEcheance: string | null
}

export interface EntreeTacheAdmin {
  idProjet: number
  idEtudiant: number
  titre: string
  statut: StatutTacheAdmin
  dateEcheance: string | null
}

export type RoleMaquette =
  | 'ADMINISTRATEUR'
  | 'DIRECTION'
  | 'RESPONSABLE_PARTENARIAT'
  | 'ENSEIGNANT'
  | 'ETUDIANT'
  | 'PARTENAIRE_EXTERNE'
  | 'OBSERVATEUR'

export interface CompteMaquette {
  id: number
  nom: string
  email: string
  role: RoleMaquette
  actif: boolean
}
