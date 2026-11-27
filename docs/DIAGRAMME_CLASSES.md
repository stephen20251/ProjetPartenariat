# Diagramme de classes – Plateforme de Gestion des Partenariats EMIT

Ce diagramme décrit les entités JPA du backend et les tables PostgreSQL correspondantes, avec leurs relations.
Il est écrit en **Mermaid**, que VS Code (extension *Markdown Preview Mermaid Support*), GitHub et GitLab affichent directement. Il peut aussi être exporté en PNG ou SVG depuis https://mermaid.live.

## 1. Diagramme complet

```mermaid
classDiagram
    direction TB

    class Utilisateur {
        +Long id
        +String login
        +String motDePasse
        +Role role
        +String nomAffiche
        +boolean actif
        +LocalDateTime dateCreation
    }

    class Partenaire {
        +Long idPartenaire
        +String nomEntreprise
        +String secteur
        +String contactEmail
        +String telephone
        +String adresse
        +String description
        +StatutPartenaire statut
        +calculerStatut() RG2
    }

    class Contrat {
        +Long idContrat
        +String objet
        +LocalDate dateDebut
        +LocalDate dateFin
        +StatutContrat statut
        +LocalDate dateDemandeRenouvellement
        +String motifRenouvellement
    }

    class AlerteContrat {
        +Long idAlerte
        +String message
        +LocalDateTime dateAlerte
        +boolean traitee
        +LocalDateTime dateTraitement
    }

    class Projet {
        +Long idProjet
        +String titre
        +String description
        +StatutProjet statut
        +int tauxAvancement
        +LocalDate dateDebut
        +LocalDate dateFin
        +LocalDateTime dateCloture
        +calculerTaux()
    }

    class Responsable {
        +Long idResponsable
        +String nom
        +String email
        +String zoneDeResponsabilite
    }

    class Etudiant {
        +Long idEtudiant
        +String numeroMatricule
        +String nom
        +String prenom
        +String email
        +String filiere
        +String niveau
        +String bio
        +String cheminCV
        +String contenuCV
    }

    class MatriculeAutorise {
        +Long id
        +String numeroMatricule
        +boolean utilise
        +LocalDateTime dateAjout
    }

    class Competence {
        +Long idCompetence
        +String nom
    }

    class Equipe {
        +Long idEquipe
        +String nomEquipe
        +LocalDate dateCreation
    }

    class MembreEquipe {
        +Long idEquipe «PK, FK»
        +Long idEtudiant «PK, FK»
        +String role
    }

    class Tache {
        +Long idTache
        +String titre
        +String description
        +StatutTache statut
        +LocalDate dateEcheance
    }

    class Evaluation {
        +Long idEvaluation
        +int note «1..5»
        +String commentaire
        +LocalDate date
    }

    class Offre {
        +Long idOffre
        +String titre
        +String description
        +TypeOffre type
        +LocalDate datePublication
    }

    class Message {
        +Long idMessage
        +String contenu
        +LocalDateTime dateEnvoi
        +boolean lu
    }

    class Notification {
        +Long idNotification
        +String contenu
        +boolean lue
        +LocalDateTime dateCreation
    }

    class Publication {
        +Long idPublication
        +String contenu
        +LocalDateTime datePublication
    }

    class Commentaire {
        +Long idCommentaire
        +String contenu
        +LocalDateTime dateCommentaire
    }

    class Connexion {
        +Long idConnexion
        +StatutConnexion statut
        +LocalDateTime dateDemande
    }

    %% ---- Comptes ----
    Utilisateur "1" -- "0..1" Partenaire : compte
    Utilisateur "1" -- "0..1" Etudiant : compte
    MatriculeAutorise "1" .. "0..1" Etudiant : valide RG1

    %% ---- Partenariat ----
    Partenaire "1" -- "0..*" Contrat : possède
    Contrat "1" -- "0..*" AlerteContrat : déclenche RG3
    Partenaire "1" -- "0..*" Projet : propose
    Partenaire "1" -- "0..*" Offre : publie
    Responsable "0..1" -- "0..*" Projet : supervise

    %% ---- Réalisation ----
    Projet "1" -- "0..1" Equipe : réalisé par RG7
    Equipe "1" *-- "0..*" MembreEquipe : composée de
    Etudiant "1" -- "0..*" MembreEquipe : membre RG8
    Projet "1" *-- "0..*" Tache : regroupe
    Etudiant "0..1" -- "0..*" Tache : assignée à
    Projet "1" -- "0..1" Evaluation : évalué RG6
    Partenaire "1" -- "0..*" Evaluation : rédige

    %% ---- Compétences / matching ----
    Etudiant "0..*" -- "0..*" Competence : possède RG4
    Projet "0..*" -- "0..*" Competence : requiert
    Offre "0..*" -- "0..*" Competence : requiert

    %% ---- Communication ----
    Utilisateur "1" -- "0..*" Message : expéditeur
    Utilisateur "1" -- "0..*" Message : destinataire
    Utilisateur "1" -- "0..*" Notification : reçoit

    %% ---- Réseau social ----
    Etudiant "1" -- "0..*" Publication : publie
    Publication "1" *-- "0..*" Commentaire : contient
    Etudiant "1" -- "0..*" Commentaire : écrit
    Etudiant "1" -- "0..*" Connexion : demandeur
    Etudiant "1" -- "0..*" Connexion : destinataire
```

## 2. Énumérations

```mermaid
classDiagram
    direction LR
    class Role {
        <<enumeration>>
        ADMIN
        PARTENAIRE
        ETUDIANT
    }
    class StatutPartenaire {
        <<enumeration>>
        ACTIF
        INACTIF
    }
    class StatutContrat {
        <<enumeration>>
        ACTIF
        RENOUVELLEMENT_DEMANDE
        EXPIRE
        RESILIE
    }
    class StatutProjet {
        <<enumeration>>
        EN_ATTENTE
        EN_COURS
        TERMINE
        REJETE
    }
    class StatutTache {
        <<enumeration>>
        A_FAIRE
        EN_COURS
        TERMINE
    }
    class TypeOffre {
        <<enumeration>>
        PROJET
        STAGE
    }
    class StatutConnexion {
        <<enumeration>>
        EN_ATTENTE
        ACCEPTEE
        REFUSEE
    }
```

## 3. Vue simplifiée du cœur métier (pour le rapport)

```mermaid
classDiagram
    direction LR
    Partenaire "1" --> "1..*" Contrat
    Partenaire "1" --> "1..*" Projet
    Partenaire "1" --> "1..*" Offre
    Projet "1" --> "1" Equipe
    Equipe "1" --> "1..*" MembreEquipe
    MembreEquipe "0..*" --> "1" Etudiant
    Projet "1" --> "1..*" Tache
    Tache "0..*" --> "1" Etudiant
    Projet "1" --> "0..1" Evaluation
    Etudiant "1..*" --> "1..*" Competence
    Projet --> Responsable
```

## 4. Correspondance classes ↔ tables PostgreSQL

| Classe | Table | Clés étrangères / contraintes |
|---|---|---|
| Utilisateur | `utilisateur` | `login` UNIQUE |
| Partenaire | `partenaire` | `id_utilisateur` → utilisateur (UNIQUE) |
| Contrat | `contrat` | `id_partenaire` → partenaire |
| AlerteContrat | `alerte_contrat` | `id_contrat` → contrat |
| Projet | `projet` | `id_partenaire` → partenaire, `id_responsable` → responsable |
| Responsable | `responsable` | – |
| Etudiant | `etudiant` | `numero_matricule` UNIQUE, `id_utilisateur` → utilisateur (UNIQUE) |
| MatriculeAutorise | `matricule_autorise` | `numero_matricule` UNIQUE |
| Competence | `competence` | `nom` UNIQUE |
| — | `etudiant_competence` | (id_etudiant, id_competence) |
| — | `projet_competence` | (id_projet, id_competence) |
| — | `offre_competence` | (id_offre, id_competence) |
| Equipe | `equipe` | `id_projet` → projet **UNIQUE (RG7)** |
| MembreEquipe | `membre_equipe` | PK (id_equipe, id_etudiant) |
| Tache | `tache` | `id_projet` → projet, `id_etudiant` → etudiant (nullable) |
| Evaluation | `evaluation` | `id_projet` → projet **UNIQUE**, `id_partenaire` → partenaire |
| Offre | `offre` | `id_partenaire` → partenaire |
| Message | `message` | `expediteur_id`, `destinataire_id` → utilisateur |
| Notification | `notification` | `id_utilisateur` → utilisateur |
| Publication | `publication` | `id_auteur` → etudiant |
| Commentaire | `commentaire` | `id_publication` → publication, `id_auteur` → etudiant |
| Connexion | `connexion` | `id_demandeur`, `id_destinataire` → etudiant, UNIQUE (demandeur, destinataire) |

## 5. Écarts par rapport au dictionnaire de données du CDC

| Ajout | Raison |
|---|---|
| `Utilisateur` | Un compte de connexion commun aux 3 rôles (JWT). Login = email pour Admin et Partenaire, matricule pour Étudiant |
| `MatriculeAutorise` | **RG1** : liste des matricules validés par l'établissement |
| `Competence` (+ tables d'association) | Le CDC indique « un étudiant possède plusieurs compétences (1,n) ». Un référentiel commun rend le matching possible |
| `AlerteContrat` | **RG3** : historique et traitement des alertes d'expiration |
| `Notification` | Notifications prévues dans la couche métier (§5 du CDC) |
| `Publication`, `Commentaire`, `Connexion` | Réseau social interne (publier, se connecter à d'autres étudiants) |
| `Projet.statut` + `REJETE` | Permet de refuser une proposition de projet |
| `Contrat.motifRenouvellement` | Formulaire de demande de renouvellement (la signature électronique est hors périmètre) |
| `Etudiant.contenuCV`, `bio`, `filiere`, `niveau` | Texte du CV utilisé par le matching, et informations du profil social |
