import type {
  Contrat,
  Conversation,
  Evaluation,
  Partenaire,
  Projet,
  PropositionProjet,
} from '@/domaine'

/** Convertit un décalage en date ISO relative à aujourd'hui. */
function dateRelative(delaiJours: number): string {
  const date = new Date()
  date.setDate(date.getDate() + delaiJours)
  return date.toISOString()
}

/** Partenaire derrière le compte de démonstration `partenaire@emit.mg`. */
export const PARTENAIRE_CONNECTE: Partenaire = {
  id: 'p-technova',
  nomEntreprise: 'TechNova',
  secteur: 'Technologies',
  telephone: '+261 34 12 345 67',
  emailContact: 'contact@technova.mg',
  adresse: 'Antananarivo',
  description: 'ESN spécialisée en développement d’applications web et mobile',
  statut: 'ACTIF',
}

/** Contrats du partenaire (c-2024 : expire dans ~30 jours → alerte RG3). */
export const CONTRATS_MAQUETTE: readonly Contrat[] = [
  {
    id: 'c-2024',
    partenaireId: 'p-technova',
    intitule: 'Convention de partenariat 2024-2025',
    dateDebut: dateRelative(-300),
    dateFin: dateRelative(30),
    etat: 'ACTIF',
    dateDemandeRenouvellement: null,
    motifRenouvellement: null,
  },
  {
    id: 'c-2025',
    partenaireId: 'p-technova',
    intitule: 'Convention de partenariat 2025-2026',
    dateDebut: dateRelative(-90),
    dateFin: dateRelative(275),
    etat: 'ACTIF',
    dateDemandeRenouvellement: null,
    motifRenouvellement: null,
  },
  {
    id: 'c-2023',
    partenaireId: 'p-technova',
    intitule: 'Convention de partenariat 2023-2024',
    dateDebut: dateRelative(-700),
    dateFin: dateRelative(-180),
    etat: 'EXPIRE',
    dateDemandeRenouvellement: null,
    motifRenouvellement: null,
  },
  {
    id: 'c-2022',
    partenaireId: 'p-technova',
    intitule: 'Convention de partenariat 2022-2023',
    dateDebut: dateRelative(-1100),
    dateFin: dateRelative(-400),
    etat: 'RENOUVELLEMENT_DEMANDE',
    dateDemandeRenouvellement: dateRelative(-5),
    motifRenouvellement: 'Poursuite de la collaboration',
  },
]

/** Projets du partenaire (p-4 et p-5 terminés → supports d'évaluation RG6). */
export const PROJETS_MAQUETTE: readonly Projet[] = [
  {
    id: 'p-1',
    partenaireId: 'p-technova',
    titre: 'Plateforme de suivi qualité',
    description:
      "Conception d'une plateforme interne de suivi de la qualité des livraisons pour le réseau de points de vente.",
    etat: 'EN_COURS',
    tauxAvancement: 65,
    dateDebut: dateRelative(-120),
    dateFin: null,
    dateCloture: null,
  },
  {
    id: 'p-2',
    partenaireId: 'p-technova',
    titre: 'Refonte du site e-commerce',
    description:
      'Modernisation du site vitrine et du parcours de commande, avec gestion des stocks en temps réel.',
    etat: 'EN_COURS',
    tauxAvancement: 35,
    dateDebut: dateRelative(-60),
    dateFin: null,
    dateCloture: null,
  },
  {
    id: 'p-3',
    partenaireId: 'p-technova',
    titre: 'Application mobile de fidélité',
    description:
      'Développement d’une application mobile de fidélité clients avec programme de récompenses.',
    etat: 'EN_ATTENTE',
    tauxAvancement: 0,
    dateDebut: null,
    dateFin: null,
    dateCloture: null,
  },
  {
    id: 'p-4',
    partenaireId: 'p-technova',
    titre: 'Analyse de données clients',
    description:
      'Étude des données de consommation et segmentation de la clientèle pour cibler les campagnes.',
    etat: 'TERMINE',
    tauxAvancement: 100,
    dateDebut: dateRelative(-365),
    dateFin: dateRelative(-120),
    dateCloture: dateRelative(-118),
  },
  {
    id: 'p-5',
    partenaireId: 'p-technova',
    titre: 'Intégration de paiement mobile',
    description:
      'Intégration des solutions de paiement mobile (Mobile Money) dans l’application de commande.',
    etat: 'TERMINE',
    tauxAvancement: 100,
    dateDebut: dateRelative(-240),
    dateFin: dateRelative(-10),
    dateCloture: dateRelative(-9),
  },
]

/** Résumés de démonstration pour l'équipe et les tâches (lecture seule). */
export const SUIVI_MAQUETTE_PROJETS: Record<
  string,
  { equipe: string[]; taches: { intitule: string; terminee: boolean }[] }
> = {
  'p-1': {
    equipe: ['1 responsable pédagogique', '3 étudiants développeurs'],
    taches: [
      { intitule: 'Cadrage des besoins', terminee: true },
      { intitule: 'Conception de l’interface', terminee: true },
      { intitule: 'Développement du tableau de bord', terminee: false },
    ],
  },
  'p-2': {
    equipe: ['1 responsable pédagogique', '2 étudiants développeurs'],
    taches: [
      { intitule: 'Audit du site existant', terminee: true },
      { intitule: 'Refonte du parcours de commande', terminee: false },
    ],
  },
  'p-4': {
    equipe: ['1 responsable pédagogique', '2 étudiants analystes'],
    taches: [
      { intitule: 'Collecte des données', terminee: true },
      { intitule: 'Analyse et segmentation', terminee: true },
    ],
  },
  'p-5': {
    equipe: ['1 responsable pédagogique', '3 étudiants développeurs'],
    taches: [
      { intitule: 'Intégration Mobile Money', terminee: true },
      { intitule: 'Tests de paiement', terminee: true },
    ],
  },
}

/** Évaluations déjà déposées (p-5 terminé sans évaluation → RG6). */
export const EVALUATIONS_MAQUETTE: readonly Evaluation[] = [
  {
    id: 'e-1',
    projetId: 'p-4',
    partenaireId: 'p-technova',
    note: 4,
    commentaire:
      'Très bonne collaboration, livrables conformes et respect des délais.',
    date: dateRelative(-110),
  },
]

/** Propositions de projet/stage soumises à l'administration. */
export const PROPOSITIONS_MAQUETTE: readonly PropositionProjet[] = [
  {
    id: 'o-1',
    partenaireId: 'p-technova',
    titre: 'Chatbot de support client',
    description:
      'Mise en place d’un assistant virtuel pour répondre aux questions fréquentes des clients.',
    type: 'PROJET',
    statut: 'EN_ATTENTE',
    dateSoumission: dateRelative(-3),
  },
  {
    id: 'o-2',
    partenaireId: 'p-technova',
    titre: 'Tableau de bord décisionnel (BI)',
    description:
      'Création d’un tableau de bord temps réel pour piloter les ventes par région.',
    type: 'PROJET',
    statut: 'EN_ATTENTE',
    dateSoumission: dateRelative(-1),
  },
  {
    id: 'o-3',
    partenaireId: 'p-technova',
    titre: 'Stage qualité logicielle',
    description:
      'Stage de 3 mois pour accompagner l’équipe qualité dans l’automatisation des tests.',
    type: 'STAGE',
    statut: 'VALIDEE',
    dateSoumission: dateRelative(-30),
  },
]

/** Conversation entre le partenaire et l'administration EMIT. */
export const CONVERSATIONS_MAQUETTE: readonly Conversation[] = [
  {
    id: 'conv-1',
    partenaireId: 'p-technova',
    titre: 'Administration EMIT',
    messages: [
      {
        id: 'm-1',
        conversationId: 'conv-1',
        expediteur: 'administration',
        contenu:
          'Bonjour, nous avons bien reçu votre proposition « Chatbot de support client ». Elle sera présentée à la commission partenariats.',
        dateEnvoi: dateRelative(-3),
        lu: true,
      },
      {
        id: 'm-2',
        conversationId: 'conv-1',
        expediteur: 'partenaire',
        contenu: 'Merci. Sous quel délai cette commission se réunit-elle ?',
        dateEnvoi: dateRelative(-2),
        lu: true,
      },
      {
        id: 'm-3',
        conversationId: 'conv-1',
        expediteur: 'administration',
        contenu:
          'La commission se réunit le premier lundi de chaque mois. Vous serez informé de la décision.',
        dateEnvoi: dateRelative(-2),
        lu: true,
      },
      {
        id: 'm-4',
        conversationId: 'conv-1',
        expediteur: 'administration',
        contenu:
          'Petit rappel : votre convention 2024-2025 arrive à expiration dans 30 jours. Vous pouvez en demander le renouvellement depuis l’espace Contrats.',
        dateEnvoi: dateRelative(-1),
        lu: false,
      },
    ],
  },
]