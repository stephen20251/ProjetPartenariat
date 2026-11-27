# **CAHIER DES CHARGES** 

**Plateforme de Gestion des Partenariats et suivi des projets Étudiants** 

1 

## **1. Contexte du projet** 

EMIT collabore de plus en plus avec des entreprises partenaires pour proposer aux étudiants des projets concrets, des stages et des missions professionnalisantes. Cette collaboration reste aujourd'hui gérée de façon dispersée : échanges par courriel, suivi manuel des contrats, absence de visibilité centralisée sur l'avancement des projets et sur l'adéquation entre les compétences des étudiants et les besoins des partenaires. 

Le projet consiste à concevoir et développer une plateforme web centralisée permettant de gérer l'ensemble du cycle de vie des partenariats (proposition, contractualisation, réalisation, évaluation, renouvellement), de mettre en relation les étudiants avec des projets adaptés à leur profil, et de donner à l'administration une vision globale et en temps réel de l'activité, à travers un back-office dédié. 

## **2. Objectifs du projet** 

La plateforme vise à répondre aux objectifs suivants : 

- Centraliser la gestion des partenariats, des contrats et de leur cycle de vie (proposition, renouvellement, expiration). 

- Automatiser la mise en relation entre les étudiants et les projets grâce à une analyse automatique des CV déposés (matching). 

- Offrir aux partenaires un espace dédié pour suivre l'historique de leurs projets, évaluer les collaborations et proposer de nouveaux projets. 

- Faciliter la constitution d'équipes projet et le suivi des tâches assignées à chaque étudiant. 

- Fournir à l'administration un tableau de bord global permettant de piloter l'avancement de tous les projets et de détecter les contrats arrivant à expiration. 

- Développer un réseau social interne favorisant les échanges entre étudiants. 

## **3. Cibles et utilisateurs** 

|**Acteur**|**Description**|**Besoins principaux**|
|---|---|---|
|Partenaire|Entreprise ou organisation collaborant<br>avec l'établissement|Gérer ses projets, consulter son historique,<br>évaluer les collaborations, échanger avec<br>l'admin, demander un renouvellement de<br>contrat|
|Étudiant|Utilisateur inscrit via son numéro<br>matricule|Déposer son CV, consulter les projets et<br>offres compatibles, rejoindre une équipe,<br>échanger via le réseau social interne|
|Administrateur|Personnel de l'EMIT responsable du<br>pilotage|Superviser les partenariats, les contrats,<br>les équipes, les tâches et l'avancement<br>global des projets|



## **4. Périmètre du projet** 

### **Inclus dans le périmètre** 

- Module Partenariat : gestion CRUD des partenariats, création d'équipes, historique, évaluation, renouvellement, proposition de projet, messagerie. 

2 

- Module Étudiant : authentification par matricule, dépôt de CV, matching automatique, consultation des projets et des offres, réseau social interne. 

- Module Admin / Back-office : tableau de bord, gestion des partenariats et contrats, suivi des projets, gestion des étudiants, des équipes, des tâches et des responsables. 

### **Hors périmètre (à venir)** 

- Application mobile native (la plateforme est conçue comme une application web responsive). 

- Signature électronique légale des contrats (un formulaire de demande est prévu). 

## **5. Définition du projet** 

La plateforme est une application web organisée en trois espaces distincts, correspondant chacun à un type d'utilisateur (Partenaire, Étudiant, Admin), reposant sur une architecture applicative en trois couches : 

- Couche présentation : interface web (portail Partenaire, portail Étudiant, back-office Admin). 

- Couche métier : gestion des règles applicatives (matching, statuts automatiques, alertes, notifications). 

- Couche données : base de données relationnelle centralisant partenaires, contrats, projets, étudiants, équipes et tâches. 

## **6. Expression des besoins** 

### **a) Diagramme fonctionnel (cas d'utilisation, règles de gestion)** 

Cas d'utilisation par acteur : 

|**Acteur**|**Cas d'utilisation**|
|---|---|
|Partenaire|Créer / voir / modifier / supprimer un partenariat ; créer une équipe ; consulter<br>l'historique des projets ; laisser un retour et une note ; demander un renouvellement de<br>contrat ; proposer un projet ; échanger via la messagerie|
|Étudiant|S'authentifier par matricule ; déposer un CV ; consulter les projets et offres<br>correspondants ; consulter et gérer son profil réseau social ; publier et se connecter à<br>d'autres étudiants|
|Admin|Consulter le tableau de bord ; gérer les partenariats et contrats ; suivre les projets par<br>partenaire ; gérer les étudiants, les équipes, les tâches et les responsables ; traiter les<br>alertes de contrats|



### **Règles de gestion (extraits) :** 

- RG1 : l'authentification d'un étudiant n'est possible que via un numéro matricule validé par l'établissement. 

- RG2 : le statut d'un partenaire (Actif / Inactif) est calculé automatiquement selon l'existence de projets déjà réalisés avec lui. 

- RG3 : une alerte de contrat est générée automatiquement lorsque la date d'expiration approche. 

3 

- RG4 : le matching étudiant-projet est proposé automatiquement à partir de l'analyse du contenu du CV déposé. 

- RG5 : une tâche possède obligatoirement l'un des trois statuts suivants : À faire, En cours, Terminé. 

- RG6 : un partenaire ne peut laisser un retour et une note qu'après la clôture effective d'un projet. 

- RG7 : une équipe ne peut être créée pour un projet que si aucune équipe n'existe déjà pour ce projet. 

- RG8 : l'assignation d'un étudiant à une équipe ou à un projet tient compte de ses compétences déclarées. 

### **b) Architecture des données (dictionnaire des données, diagramme de classe)** 

Dictionnaire des données (entités principales) : 

|**Entité**|**Attributs principaux**|
|---|---|
|Partenaire|idPartenaire, nomEntreprise, secteur, contactEmail, téléphone,<br>statut (Actif/Inactif)|
|Contrat|idContrat, idPartenaire, dateDébut, dateFin, statut,<br>dateDemandeRenouvellement|
|Projet|idProjet, titre, description, idPartenaire, statut (En attente/En<br>cours/Terminé), tauxAvancement, dateDébut, dateFin|
|Étudiant|idÉtudiant, numéroMatricule, nom, prénom, email, cheminCV,<br>compétences|
|Équipe|idÉquipe, idProjet, nomÉquipe, dateCréation|
|MembreÉquipe|idÉquipe, idÉtudiant, rôle|
|Tâche|idTâche, idProjet, idÉtudiant, titre, statut (À faire/En<br>cours/Terminé), dateÉchéance|
|Évaluation|idÉvaluation, idProjet, idPartenaire, note, commentaire, date|
|Offre|idOffre, idPartenaire, titre, description, type (Projet/Stage),<br>datePublication|
|Message|idMessage, expéditeurId, destinataireId, contenu, dateEnvoi|
|Responsable|idResponsable, nom, zoneDeResponsabilité|



**Diagramme de classe — relations principales :** 

- Un Partenaire possède plusieurs Contrats et plusieurs Projets (1,n). 

- Un Projet est réalisé par une seule Équipe, elle-même composée de plusieurs Étudiants via MembreÉquipe (1,1 / 0,n). 

- Un Projet regroupe plusieurs Tâches, chacune assignée à un Étudiant (1,n). 

- Un Projet terminé peut faire l'objet d'une Évaluation laissée par le Partenaire (1,0..1). 

- Un Partenaire publie plusieurs Offres (1,n). 

- Un Étudiant dépose un CV et possède plusieurs Compétences (1,n). 

4 

### **c) Architecture fonctionnelle (storytelling)** 

### **Parcours Partenaire** 

Une entreprise souhaite proposer un nouveau projet aux étudiants. Elle se connecte à son compte, accède à son historique de collaborations, puis soumet une proposition de projet directement visible par l'admin. Une fois le projet validé et réalisé, elle consulte son avancement, échange avec l'administration via la messagerie, puis laisse une évaluation à la clôture du projet. 

### **Parcours Étudiant** 

Un étudiant se connecte avec son numéro matricule, dépose son CV, et reçoit automatiquement une liste de projets correspondant à ses compétences. Il consulte les offres disponibles, rejoint une équipe assignée par l'administration, suit ses tâches et échange avec d'autres étudiants via le réseau social interne. 

### **Parcours Administrateur** 

L'administrateur consulte le tableau de bord global pour visualiser l'avancement de tous les projets. Il traite les alertes de contrats arrivant à expiration, valide les propositions de projets des partenaires, constitue les équipes en fonction des compétences des étudiants, et assigne les tâches en assurant le suivi jusqu'à la clôture des projets. 

### **7. Les spécificités (SWOT)** 

|Strengths (Forces)|Centralisation de tous les partenariats et projets sur une<br>seule plateforme ; matching automatique par analyse de CV<br>; visibilité en temps réel sur l'avancement des projets ;<br>réseau social interne favorisant l'engagement étudiant.|
|---|---|
|Weaknesses (Faiblesses)|Qualité du matching dépendante de la fiabilité de l'analyse<br>des CV ; dépendance à la mise à jour régulière des données<br>par les partenaires et les étudiants ; complexité de gestion<br>des rôles multiples (Partenaire, Étudiant, Admin,<br>Responsable).|
|Opportunities (Opportunités)|Renforcement de l'image de l'établissement auprès des<br>entreprises partenaires ; possibilité d'extension vers d'autres<br>établissements ou filières ; valorisation des compétences<br>étudiantes auprès des recruteurs.|
|Threats (Menaces)|Réticence de certains partenaires à changer leurs habitudes<br>de gestion par email ; risques liés à la confidentialité des<br>CV et données personnelles ; dépendance à l'adoption<br>effective de la plateforme par les trois types d'utilisateurs.|



### **8. Stratégie des tests** 

|**Type de test**|**Objectif**|
|---|---|
|Tests unitaires|Vérifier isolément les fonctions critiques : calcul du statut<br>partenaire, algorithme de matching, calcul du taux<br>d'avancement.|



5 

|**Type de test**|**Objectif**|
|---|---|
|Tests d'intégration|Vérifier les échanges entre modules : Partenariat ↔ Projet<br>↔ Équipe ↔ Tâche.|
|Tests fonctionnels|Valider chaque cas d'utilisation par acteur (dépôt de CV,<br>création d'équipe, évaluation, etc.).|
|Tests de non-régression|S'assurer qu'une nouvelle fonctionnalité n'altère pas les<br>modules existants.|
|Tests de sécurité|Contrôler l'authentification par matricule, la gestion des<br>droits d'accès par rôle et la protection des données<br>personnelles.|
|Tests d'acceptation (recette)|Validation finale de chaque module par les utilisateurs<br>représentatifs (partenaire, étudiant, admin) avant mise en<br>production.|



### **9. Planning (diagramme de Gantt, sprints)** 

Le projet est organisé en méthodologie Agile / Scrum, découpé en sprints: 

|**Sprint**|**Contenu**|
|---|---|
|Sprint 0 — Cadrage|Rédaction du cahier des charges,<br>modélisation des données, maquettage des<br>interfaces|
|Sprint 1|Module Étudiant : authentification, dépôt<br>de CV, matching automatique|
|Sprint 2|Module Partenariat : CRUD partenariat,<br>contrats, historique, propositions de projet|
|Sprint 3|Module Admin : tableau de bord, gestion<br>des équipes et des tâches, alertes de<br>contrats|
|Sprint 4|Messagerie, réseau social interne, gestion<br>des responsables|
|Sprint 5 —<br>Stabilisation|Tests d'intégration, tests de recette,<br>correction des anomalies, déploiement|



6 

