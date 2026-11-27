import type {
  AlerteAdmin,
  EtudiantAdmin,
  IndicateursAdmin,
  PartenaireAdmin,
  ProjetPartenaireAdmin,
  ProjetSuiviAdmin,
  ResponsableAdmin,
  TacheAdmin,
  CompteMaquette,
} from '../types'

export const indicateursMaquette: IndicateursAdmin = {
  totalPartenaires: 12,
  partenairesActifs: 8,
  partenairesInactifs: 4,
  totalEtudiants: 240,
  etudiantsAvecCV: 180,
  totalProjets: 30,
  projetsParStatut: { EN_ATTENTE: 3, EN_COURS: 15, TERMINE: 10, REJETE: 2 },
  avancementMoyenProjetsEnCours: 46.7,
  totalContrats: 12,
  contratsParStatut: {
    ACTIF: 9,
    RENOUVELLEMENT_DEMANDE: 1,
    EXPIRE: 2,
    RESILIE: 0,
  },
  contratsExpirantBientot: 2,
  alertesNonTraitees: 2,
  totalEquipes: 25,
  tachesParStatut: { A_FAIRE: 40, EN_COURS: 25, TERMINE: 90 },
  tachesEnRetard: 6,
  propositionsEnAttente: 3,
}

export const projetsParPartenaireMaquette: ProjetPartenaireAdmin[] = [
  {
    idPartenaire: 1,
    nomPartenaire: 'TechMada',
    statutPartenaire: 'ACTIF',
    nombreProjets: 3,
    projetsEnCours: 2,
    projetsTermines: 1,
    avancementMoyen: 55,
    noteMoyenne: 4,
  },
  {
    idPartenaire: 2,
    nomPartenaire: 'Solutions Numériques',
    statutPartenaire: 'ACTIF',
    nombreProjets: 2,
    projetsEnCours: 1,
    projetsTermines: 1,
    avancementMoyen: 72,
    noteMoyenne: 4.5,
  },
  {
    idPartenaire: 3,
    nomPartenaire: 'Horizon Conseil',
    statutPartenaire: 'INACTIF',
    nombreProjets: 1,
    projetsEnCours: 0,
    projetsTermines: 0,
    avancementMoyen: 0,
    noteMoyenne: null,
  },
]

export const alertesMaquette: AlerteAdmin[] = [
  {
    id: 1,
    idContrat: 1,
    idPartenaire: 1,
    nomPartenaire: 'TechMada',
    dateFinContrat: '2026-10-24',
    message: 'La convention arrive à échéance dans 12 jours.',
    dateAlerte: '2026-10-12T08:00:00',
    traitee: false,
    dateTraitement: null,
    priorite: 'HAUTE',
    lue: false,
    archivee: false,
    responsable: 'M. Randria',
  },
  {
    id: 2,
    idContrat: 2,
    idPartenaire: 2,
    nomPartenaire: 'Solutions Numériques',
    dateFinContrat: '2026-11-05',
    message: 'Une demande de renouvellement attend une décision.',
    dateAlerte: '2026-10-10T08:00:00',
    traitee: false,
    dateTraitement: null,
    priorite: 'MOYENNE',
    lue: true,
    archivee: false,
    responsable: null,
  },
]

export const partenairesMaquette: PartenaireAdmin[] = [
  {
    id: 1,
    nomEntreprise: 'TechMada',
    secteur: 'Technologies',
    contactEmail: 'contact@techmada.mg',
    telephone: '+261 34 00 000 00',
    statut: 'ACTIF',
    nombreProjets: 3,
    etatCompte: 'VALIDE',
  },
  {
    id: 2,
    nomEntreprise: 'Solutions Numériques',
    secteur: 'Conseil IT',
    contactEmail: 'contact@solutions.mg',
    telephone: null,
    statut: 'ACTIF',
    nombreProjets: 2,
    etatCompte: 'EN_ATTENTE',
  },
  {
    id: 3,
    nomEntreprise: 'Horizon Conseil',
    secteur: 'Conseil',
    contactEmail: 'bonjour@horizon.mg',
    telephone: '+261 20 00 000 00',
    statut: 'INACTIF',
    nombreProjets: 1,
    etatCompte: 'DESACTIVE',
  },
]

export const projetsSuiviMaquette: ProjetSuiviAdmin[] = [
  {
    id: 1,
    titre: 'Plateforme RH',
    partenaire: 'TechMada',
    statut: 'EN_COURS',
    avancement: 65,
    responsable: 'M. Randria',
    responsableId: 1,
    equipe: 'Équipe RH',
    idEquipe: 1,
    membres: [
      { idEtudiant: 1, nom: 'Jean Rakoto', role: 'Développeur' },
      { idEtudiant: 2, nom: 'Lova Rabe', role: 'Développeuse' },
    ],
  },
  {
    id: 2,
    titre: 'Portail de suivi',
    partenaire: 'Solutions Numériques',
    statut: 'EN_ATTENTE',
    avancement: 0,
    responsable: null,
    responsableId: null,
    equipe: null,
    idEquipe: null,
    membres: [],
  },
  {
    id: 3,
    titre: 'Application de stock',
    partenaire: 'TechMada',
    statut: 'EN_COURS',
    avancement: 30,
    responsable: 'Mme Ranaivo',
    responsableId: 2,
    equipe: 'Équipe Stock',
    idEquipe: 2,
    membres: [{ idEtudiant: 3, nom: 'Mialy Andria', role: 'Développeuse' }],
  },
]

export const tachesMaquette: TacheAdmin[] = [
  { id: 1, idProjet: 1, titreProjet: 'Plateforme RH', titre: 'Maquetter les écrans', idEtudiant: 1, nomEtudiant: 'Jean Rakoto', statut: 'EN_COURS', dateEcheance: '2026-10-20' },
  { id: 2, idProjet: 1, titreProjet: 'Plateforme RH', titre: 'Préparer le schéma de données', idEtudiant: 2, nomEtudiant: 'Lova Rabe', statut: 'A_FAIRE', dateEcheance: '2026-10-25' },
  { id: 3, idProjet: 3, titreProjet: 'Application de stock', titre: 'Créer les tests API', idEtudiant: 3, nomEtudiant: 'Mialy Andria', statut: 'TERMINE', dateEcheance: null },
]

export const etudiantsMaquette: EtudiantAdmin[] = [
  { id: 1, numeroMatricule: 'EMIT001', nom: 'Rakoto', prenom: 'Jean', email: 'jean@emit.mg', filiere: 'Informatique', niveau: 'M1', bio: null, cvDepose: true },
  { id: 2, numeroMatricule: 'EMIT002', nom: 'Rabe', prenom: 'Lova', email: 'lova@emit.mg', filiere: 'Informatique', niveau: 'M1', bio: null, cvDepose: false },
  { id: 3, numeroMatricule: 'EMIT003', nom: 'Andria', prenom: 'Mialy', email: 'mialy@emit.mg', filiere: 'Gestion', niveau: 'L3', bio: null, cvDepose: true },
]

export const responsablesMaquette: ResponsableAdmin[] = [
  { id: 1, nom: 'M. Randria', email: null, zoneDeResponsabilite: 'Informatique' },
  { id: 2, nom: 'Mme Ranaivo', email: null, zoneDeResponsabilite: 'Informatique' },
  { id: 3, nom: 'M. Ravel', email: null, zoneDeResponsabilite: 'Gestion' },
]

export const comptesMaquette: CompteMaquette[] = [
  { id: 1, nom: 'Aina Rakoto', email: 'aina@emit.mg', role: 'ADMINISTRATEUR', actif: true },
  { id: 2, nom: 'M. Randria', email: 'randria@emit.mg', role: 'RESPONSABLE_PARTENARIAT', actif: true },
  { id: 3, nom: 'Jean Rakoto', email: 'jean@emit.mg', role: 'ETUDIANT', actif: true },
  { id: 4, nom: 'TechMada', email: 'contact@techmada.mg', role: 'PARTENAIRE_EXTERNE', actif: true },
]
