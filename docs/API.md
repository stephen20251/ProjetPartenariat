# Documentation des API – Plateforme de Gestion des Partenariats EMIT

- **URL de base** : `http://localhost:8080/api`
- **Format** : JSON (sauf dépôt de CV en `multipart/form-data`)
- **Authentification** : JWT. Après connexion, envoyer l'en-tête `Authorization: Bearer <token>` à chaque requête.
- **Swagger UI** (test interactif) : `http://localhost:8080/swagger-ui.html`

**Rôles** : `ADMIN`, `PARTENAIRE`, `ETUDIANT`. Dans les tableaux, « Tous » signifie *tout utilisateur connecté*. « Public » signifie *sans jeton*.

## Sommaire

1. [Authentification](#1-authentification)
2. [Partenaires](#2-partenaires)
3. [Contrats et renouvellement](#3-contrats-et-renouvellement)
4. [Alertes de contrats (RG3)](#4-alertes-de-contrats-rg3)
5. [Projets](#5-projets)
6. [Équipes](#6-équipes)
7. [Tâches](#7-tâches)
8. [Évaluations](#8-évaluations)
9. [Offres (projets / stages)](#9-offres-projets--stages)
10. [Étudiants, CV et matching](#10-étudiants-cv-et-matching)
11. [Messagerie](#11-messagerie)
12. [Réseau social interne](#12-réseau-social-interne)
13. [Notifications](#13-notifications)
14. [Référentiels (compétences, responsables, matricules)](#14-référentiels)
15. [Tableau de bord Admin](#15-tableau-de-bord-admin)
16. [Enums](#16-valeurs-des-enums)
17. [Codes d'erreur](#17-codes-de-réponse-et-erreurs)
18. [Scénario complet](#18-scénario-complet-curl)

---

## 1. Authentification

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Connexion Admin / Partenaire (email + mot de passe) |
| POST | `/auth/etudiant/login` | Public | Connexion Étudiant par **numéro matricule** (RG1) |
| POST | `/auth/etudiant/inscription` | Public | Création du compte étudiant. Le matricule doit être validé par l'établissement (RG1) |
| POST | `/auth/partenaire/inscription` | Public | Inscription d'une entreprise partenaire |
| GET | `/auth/me` | Tous | Utilisateur connecté (`idPartenaire` / `idEtudiant` inclus) |
| PUT | `/auth/mot-de-passe` | Tous | Changer son mot de passe |

**POST `/auth/login`**
```json
{ "email": "admin@emit.mg", "motDePasse": "Admin@123" }
```

**POST `/auth/etudiant/login`**
```json
{ "numeroMatricule": "EMIT001", "motDePasse": "secret1" }
```

**POST `/auth/etudiant/inscription`** → `201`
```json
{
  "numeroMatricule": "EMIT001", "nom": "Rakoto", "prenom": "Jean",
  "email": "jean@emit.mg", "filiere": "Informatique", "niveau": "L3",
  "motDePasse": "secret1"
}
```
`409` si le matricule n'est pas dans la liste validée ou s'il est déjà utilisé.
Le formulaire frontend demande le matricule, le nom, le prénom, l'email et un
mot de passe d'au moins 6 caractères ; filière et niveau sont facultatifs. La
confirmation du mot de passe est vérifiée côté interface et n'est pas envoyée à l'API.

**POST `/auth/partenaire/inscription`** → `201`
```json
{
  "nomEntreprise": "TechMada", "secteur": "IT", "contactEmail": "contact@techmada.mg",
  "telephone": "+261 34 00 000 00", "adresse": "Antananarivo", "description": "ESN",
  "motDePasse": "secret1"
}
```
Le formulaire frontend demande le nom de l'entreprise, l'email de contact et un
mot de passe d'au moins 6 caractères ; secteur, téléphone, adresse et description
sont facultatifs. La confirmation du mot de passe est vérifiée côté interface.

**Réponse commune (login / inscription)**
```json
{
  "token": "eyJhbGciOiJIUzM4NCJ9...",
  "type": "Bearer",
  "expireDans": 86400,
  "utilisateur": { "id": 3, "login": "EMIT001", "email": "jean@emit.mg",
                   "role": "ETUDIANT", "nomAffiche": "Jean Rakoto",
                   "idPartenaire": null, "idEtudiant": 1 }
}
```

**PUT `/auth/mot-de-passe`** → `204`
```json
{ "ancien": "secret1", "nouveau": "nouveauSecret" }
```
Cet endpoint nécessite l'ancien mot de passe et ne permet pas à lui seul de
récupérer un mot de passe oublié. Un endpoint public de réinitialisation reste
à définir pour activer l'envoi du formulaire frontend.

---

## Administration des utilisateurs

Toutes les routes de cette section nécessitent le rôle `ADMIN`. Les seuls rôles
pris en charge sont `ADMIN`, `PARTENAIRE` et `ETUDIANT`. Le rôle est en lecture
seule après création : le modifier sans convertir le profil métier associé
laisserait des données incohérentes.

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/admin/utilisateurs` | ADMIN | Lister les comptes de connexion et les profils associés |
| POST | `/admin/utilisateurs` | ADMIN | Créer un compte Admin, partenaire ou étudiant |
| PATCH | `/admin/utilisateurs/{id}/actif` | ADMIN | Activer ou désactiver un compte |

**POST `/admin/utilisateurs`**

Champs communs : `role`, `email`, `motDePasse` (6 caractères minimum).

- `ADMIN` : `nom`, `prenom`.
- `PARTENAIRE` : `nomEntreprise`; `secteur`, `telephone`, `adresse` et
  `description` sont facultatifs.
- `ETUDIANT` : `nom`, `prenom`, `numeroMatricule`, avec un matricule déjà
  autorisé dans `/admin/matricules`; `filiere` et `niveau` sont facultatifs.

Exemple de création d'un étudiant :
```json
{
  "role": "ETUDIANT",
  "email": "jean@emit.mg",
  "motDePasse": "secret1",
  "nom": "Rakoto",
  "prenom": "Jean",
  "numeroMatricule": "EMIT001",
  "filiere": "Informatique",
  "niveau": "L3"
}
```

Le mot de passe est haché avant stockage et n'est jamais renvoyé. La création
d'un étudiant marque le matricule autorisé comme utilisé. Une création partenaire
crée également son profil partenaire. Le login est l'email pour les comptes
Admin/partenaire et le matricule pour l'étudiant.

**PATCH `/admin/utilisateurs/{id}/actif`**
```json
{ "actif": false }
```
La désactivation empêche les connexions suivantes. Le dernier compte Admin
actif ne peut pas être désactivé.

La suppression d'un profil étudiant reste disponible via
`DELETE /etudiants/{id}` et supprime son compte de connexion associé en libérant
le matricule. Aucun endpoint générique de changement de rôle, de permission ou
de journal d'audit n'est fourni.

---

## 2. Partenaires

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/partenaires?statut=ACTIF` | ADMIN | Liste (filtre facultatif `ACTIF` / `INACTIF`) |
| GET | `/partenaires/me` | PARTENAIRE | Mon profil partenaire |
| GET | `/partenaires/me/historique` | PARTENAIRE | Historique de tous mes projets |
| GET | `/partenaires/{id}` | ADMIN, PARTENAIRE (lui-même) | Détail |
| POST | `/partenaires` | ADMIN | Créer un partenaire (compte de connexion créé si `motDePasse` est fourni) |
| PUT | `/partenaires/{id}` | ADMIN, PARTENAIRE (lui-même) | Modifier |
| DELETE | `/partenaires/{id}` | ADMIN, PARTENAIRE (lui-même) | Supprimer (`409` s'il a des projets ou des contrats) |

**Corps POST/PUT**
```json
{
  "nomEntreprise": "TechMada", "secteur": "IT", "contactEmail": "contact@techmada.mg",
  "telephone": "...", "adresse": "...", "description": "...", "motDePasse": "optionnel"
}
```

**Réponse**
```json
{
  "id": 1, "nomEntreprise": "TechMada", "secteur": "IT", "contactEmail": "contact@techmada.mg",
  "telephone": null, "adresse": null, "description": null,
  "statut": "ACTIF", "idUtilisateur": 2, "nombreProjets": 1, "noteMoyenne": 4.0
}
```
> **RG2** : `statut` est calculé automatiquement. Il vaut `ACTIF` dès qu'au moins un projet du partenaire est `TERMINE`, sinon `INACTIF`.
> Lorsqu'un partenaire modifie son email de contact via `PUT /partenaires/{id}`,
> l'identifiant de connexion de son compte est synchronisé avec cette nouvelle adresse.

---

## 3. Contrats et renouvellement

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/contrats?idPartenaire=&statut=` | ADMIN, PARTENAIRE (ses contrats) | Liste |
| GET | `/contrats/{id}` | ADMIN, PARTENAIRE (propriétaire) | Détail |
| POST | `/contrats` | ADMIN | Créer |
| PUT | `/contrats/{id}` | ADMIN | Modifier |
| DELETE | `/contrats/{id}` | ADMIN | Supprimer |
| POST | `/contrats/{id}/renouvellement` | PARTENAIRE | Formulaire de demande de renouvellement |
| PATCH | `/contrats/{id}/renouvellement/accepter` | ADMIN | Accepter, avec une nouvelle date de fin |
| PATCH | `/contrats/{id}/renouvellement/refuser` | ADMIN | Refuser |

**POST/PUT `/contrats`**
```json
{ "idPartenaire": 1, "objet": "Convention de partenariat",
  "dateDebut": "2026-01-01", "dateFin": "2026-12-31", "statut": "ACTIF" }
```

**POST `/contrats/{id}/renouvellement`** (corps facultatif)
```json
{ "motif": "Poursuite de la collaboration" }
```

**PATCH `/contrats/{id}/renouvellement/accepter`**
```json
{ "nouvelleDateFin": "2028-12-31" }
```

**Réponse**
```json
{
  "id": 1, "idPartenaire": 1, "nomPartenaire": "TechMada", "objet": "Convention",
  "dateDebut": "2025-10-07", "dateFin": "2026-10-17", "statut": "RENOUVELLEMENT_DEMANDE",
  "dateDemandeRenouvellement": "2026-10-07", "motifRenouvellement": "Poursuite", "joursRestants": 10
}
```

---

## 4. Alertes de contrats (RG3)

Une tâche planifiée s'exécute au démarrage puis chaque jour à 08h00. Pour chaque contrat en vigueur dont la fin approche (≤ `CONTRAT_ALERTE_JOURS`, 30 par défaut), elle crée une alerte et notifie l'admin et le partenaire. Les contrats échus passent à `EXPIRE`.

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/admin/alertes?traitee=false` | ADMIN | Liste (filtre facultatif) |
| PATCH | `/admin/alertes/{id}/traiter` | ADMIN | Marquer comme traitée |
| POST | `/admin/alertes/verifier` | ADMIN | Lancer la vérification immédiatement → `{ "alertesCreees": 1 }` |

**Réponse**
```json
{
  "id": 1, "idContrat": 1, "idPartenaire": 1, "nomPartenaire": "TechMada",
  "dateFinContrat": "2026-10-17",
  "message": "Le contrat #1 (TechMada) expire dans 10 jour(s), le 2026-10-17",
  "dateAlerte": "2026-10-07T15:40:00", "traitee": false, "dateTraitement": null
}
```

---

## 5. Projets

Cycle de vie : `EN_ATTENTE` (proposition du partenaire) → `EN_COURS` (validé par l'admin) → `TERMINE` (clôturé). Une proposition peut aussi passer à `REJETE`.

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/projets?statut=&idPartenaire=` | Tous | ADMIN : tous · PARTENAIRE : les siens · ETUDIANT : en cours et terminés |
| GET | `/projets/{id}` | Tous (selon les droits) | Détail |
| GET | `/projets/{id}/avancement` | Tous (selon les droits) | Détail des tâches et taux d'avancement |
| POST | `/projets` | PARTENAIRE, ADMIN | PARTENAIRE : **propose** (`EN_ATTENTE`) · ADMIN : crée directement (`EN_COURS`) |
| PUT | `/projets/{id}` | ADMIN, PARTENAIRE (seulement si `EN_ATTENTE`) | Modifier |
| DELETE | `/projets/{id}` | ADMIN, PARTENAIRE (seulement si `EN_ATTENTE`) | Supprimer ou retirer |
| PATCH | `/projets/{id}/valider` | ADMIN | Valider la proposition → `EN_COURS` |
| PATCH | `/projets/{id}/rejeter` | ADMIN | Rejeter (`{ "motif": "..." }` facultatif) |
| PATCH | `/projets/{id}/cloturer` | ADMIN | Clôturer → `TERMINE`, avancement à 100 %. Permet l'évaluation (RG6) et met à jour RG2 |
| PATCH | `/projets/{id}/responsable?idResponsable=3` | ADMIN | Affecter un responsable (sans paramètre : le retirer) |
| GET | `/projets/{id}/etudiants-suggeres` | ADMIN, PARTENAIRE | **RG8** : étudiants classés par adéquation de compétences |

**Corps POST/PUT**
```json
{
  "titre": "Plateforme RH", "description": "Application web de gestion RH",
  "type": "PROJET",
  "idPartenaire": 1,
  "dateDebut": "2026-11-01", "dateFin": "2027-02-28",
  "competencesRequises": [1, 2, 7],
  "idResponsable": 1
}
```
`type` accepte `PROJET`, `STAGE` ou `ALTERNANCE`. Lorsqu'il est absent, le backend utilise `PROJET` pour compatibilité avec les clients existants. Les anciens projets sans type sont renvoyés comme `PROJET`.
`idPartenaire` et `idResponsable` ne sont pris en compte que pour l'ADMIN.

**Réponse**
```json
{
  "id": 1, "titre": "Plateforme RH", "description": "...", "type": "PROJET",
  "idPartenaire": 1, "nomPartenaire": "TechMada",
  "statut": "EN_COURS", "tauxAvancement": 50, "dateDebut": "2026-10-07", "dateFin": null, "dateCloture": null,
  "competencesRequises": [{ "id": 1, "nom": "Java" }, { "id": 7, "nom": "React" }],
  "responsable": { "id": 1, "nom": "M. Randria", "email": "...", "zoneDeResponsabilite": "Informatique" },
  "idEquipe": 1
}
```

**GET `/projets/{id}/avancement`**
```json
{ "idProjet": 1, "tauxAvancement": 50, "totalTaches": 2, "aFaire": 1, "enCours": 0, "terminees": 1 }
```
> Taux d'avancement = tâches `TERMINE` / total des tâches × 100. Il est recalculé à chaque changement de tâche.

---

## 6. Équipes

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/equipes` | Tous | ADMIN : toutes · PARTENAIRE : celles de ses projets · ETUDIANT : les siennes |
| GET | `/equipes/{id}` | Tous (selon les droits) | Détail avec les membres |
| GET | `/equipes/projet/{idProjet}` | Tous (selon les droits) | Équipe d'un projet |
| POST | `/equipes` | ADMIN, PARTENAIRE (propriétaire du projet) | Créer. **RG7** : `409` si le projet a déjà une équipe |
| PUT | `/equipes/{id}` | ADMIN, PARTENAIRE | Renommer `{ "nomEquipe": "..." }` |
| DELETE | `/equipes/{id}` | ADMIN, PARTENAIRE | Supprimer |
| POST | `/equipes/{id}/membres` | ADMIN, PARTENAIRE | Ajouter un membre. **RG8** : `409` si l'étudiant n'a aucune compétence requise |
| DELETE | `/equipes/{id}/membres/{idEtudiant}` | ADMIN, PARTENAIRE | Retirer un membre (ses tâches sont désassignées) |

**POST `/equipes`**
```json
{ "idProjet": 1, "nomEquipe": "Équipe RH" }
```

**POST `/equipes/{id}/membres`**
```json
{ "idEtudiant": 1, "role": "Développeur backend", "forcer": false }
```
`forcer: true` (ADMIN uniquement) permet d'outrepasser RG8.

**Réponse**
```json
{
  "id": 1, "nomEquipe": "Équipe RH", "idProjet": 1, "titreProjet": "Plateforme RH", "dateCreation": "2026-10-07",
  "membres": [{ "idEtudiant": 1, "numeroMatricule": "EMIT001", "nom": "Rakoto", "prenom": "Jean", "role": "Développeur backend" }]
}
```

---

## 7. Tâches

**RG5** : le statut est obligatoirement `A_FAIRE`, `EN_COURS` ou `TERMINE` (`A_FAIRE` par défaut).

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/taches?idProjet=1` | Tous (ETUDIANT : seulement s'il est membre de l'équipe) | Tâches d'un projet |
| GET | `/taches/mes-taches` | ETUDIANT | Mes tâches, triées par échéance |
| GET | `/taches/{id}` | Tous (selon les droits) | Détail |
| POST | `/taches` | ADMIN | Créer et assigner. Le projet doit être `EN_COURS` et l'étudiant membre de l'équipe |
| PUT | `/taches/{id}` | ADMIN | Modifier |
| PATCH | `/taches/{id}/statut` | ADMIN, ETUDIANT assigné | Changer le statut `{ "statut": "EN_COURS" }` |
| DELETE | `/taches/{id}` | ADMIN | Supprimer |

**Corps POST/PUT**
```json
{ "idProjet": 1, "idEtudiant": 1, "titre": "Développer l'API", "description": "...",
  "statut": "A_FAIRE", "dateEcheance": "2026-11-15" }
```

**Réponse**
```json
{ "id": 1, "idProjet": 1, "titreProjet": "Plateforme RH", "idEtudiant": 1, "nomEtudiant": "Jean Rakoto",
  "titre": "Développer l'API", "description": null, "statut": "EN_COURS", "dateEcheance": "2026-11-15",
  "enRetard": false }
```

---

## 8. Évaluations

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/evaluations` | ADMIN | Toutes les évaluations |
| GET | `/evaluations/projet/{idProjet}` | Tous (selon les droits) | Évaluation d'un projet |
| GET | `/evaluations/partenaire/{idPartenaire}` | ADMIN, PARTENAIRE (lui-même) | Évaluations d'un partenaire |
| POST | `/evaluations` | PARTENAIRE | Laisser un retour et une note. **RG6** : `409` si le projet n'est pas `TERMINE`. Une seule évaluation par projet |
| DELETE | `/evaluations/{id}` | ADMIN | Supprimer |

**POST**
```json
{ "idProjet": 1, "note": 4, "commentaire": "Bon travail de l'équipe" }
```
`note` est un entier de 1 à 5.

---

## 9. Offres (projets / stages)

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/offres?type=STAGE&idPartenaire=` | Tous | Liste, de la plus récente à la plus ancienne |
| GET | `/offres/{id}` | Tous | Détail |
| POST | `/offres` | PARTENAIRE, ADMIN (`idPartenaire` obligatoire) | Publier |
| PUT | `/offres/{id}` | PARTENAIRE propriétaire, ADMIN | Modifier |
| DELETE | `/offres/{id}` | PARTENAIRE propriétaire, ADMIN | Supprimer |

**Corps**
```json
{ "idPartenaire": 1, "titre": "Stage développeur Java", "description": "6 mois",
  "type": "STAGE", "competencesRequises": [1, 2] }
```

---

## 10. Étudiants, CV et matching

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/etudiants?idCompetence=` | ADMIN | Liste (filtre facultatif par compétence) |
| GET | `/etudiants/{id}` | ADMIN, PARTENAIRE | Détail |
| PUT | `/etudiants/{id}` | ADMIN | Modifier |
| DELETE | `/etudiants/{id}` | ADMIN | Supprimer (le matricule redevient disponible) |
| GET | `/etudiants/{id}/cv` | ADMIN, l'ETUDIANT lui-même | Télécharger le CV (protection des données personnelles) |
| GET | `/etudiants/me` | ETUDIANT | Mon profil |
| PUT | `/etudiants/me` | ETUDIANT | Modifier mon profil (y compris la `bio` du réseau social) |
| PUT | `/etudiants/me/competences` | ETUDIANT | Déclarer mes compétences `{ "competences": [1, 2, 5] }` |
| POST | `/etudiants/me/cv` | ETUDIANT | **Déposer le CV** (`multipart/form-data`, champ `fichier`, `.pdf` ou `.txt`, 5 Mo max) |
| GET | `/etudiants/me/matching/projets` | ETUDIANT | **RG4** : projets en cours correspondant à mon profil |
| GET | `/etudiants/me/matching/offres` | ETUDIANT | Offres correspondant à mon profil |

**Corps PUT `/etudiants/me`**
```json
{ "nom": "Rakoto", "prenom": "Jean", "email": "jean@emit.mg", "filiere": "Informatique",
  "niveau": "M1", "bio": "Passionné de développement web" }
```

**POST `/etudiants/me/cv`**
```bash
curl -H "Authorization: Bearer $TOKEN" -F fichier=@cv.pdf http://localhost:8080/api/etudiants/me/cv
```
```json
{
  "nomFichier": "cv.pdf",
  "competencesDetectees": [{ "id": 1, "nom": "Java" }, { "id": 2, "nom": "Spring Boot" }],
  "competencesEtudiant":  [{ "id": 1, "nom": "Java" }, { "id": 2, "nom": "Spring Boot" }, { "id": 21, "nom": "SQL" }]
}
```

**GET `/etudiants/me/matching/projets`**
```json
[
  { "id": 1, "titre": "Plateforme RH", "type": "PROJET", "score": 67,
    "competencesCommunes": ["Java", "Spring Boot"], "competencesManquantes": ["React"] }
]
```

> **Algorithme de matching (RG4)**
> 1. Le texte du CV est extrait (PDFBox pour les PDF), puis mis en minuscules et débarrassé des accents.
> 2. Chaque compétence du référentiel présente comme mot entier est ajoutée au profil. « Java » ne correspond pas à « JavaScript », et « C++ » ou « C# » sont reconnus.
> 3. Score = compétences requises possédées / compétences requises × 100. Seuls les résultats avec un score > 0 sont renvoyés, du meilleur au moins bon.

---

## 11. Messagerie

Échanges autorisés : Partenaire ↔ Admin, Étudiant ↔ Admin, Étudiant ↔ Étudiant.

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/messages/contacts` | Tous | Personnes que je peux contacter (`idUtilisateur`) |
| POST | `/messages` | Tous | Envoyer `{ "destinataireId": 1, "contenu": "Bonjour" }` |
| GET | `/messages/conversation/{idUtilisateur}` | Tous | Fil de discussion. Les messages reçus sont marqués comme lus |
| GET | `/messages/recus` | Tous | Messages reçus |
| GET | `/messages/envoyes` | Tous | Messages envoyés |
| GET | `/messages/non-lus` | Tous | `{ "nonLus": 3 }` |
| PATCH | `/messages/{id}/lu` | Destinataire | Marquer comme lu |

> `destinataireId` est l'**id Utilisateur** (compte de connexion), pas l'id partenaire ou étudiant. Utilisez `/messages/contacts` ou le champ `idUtilisateur` des réponses.

**Réponse**
```json
{ "id": 1, "expediteurId": 2, "expediteurNom": "TechMada", "destinataireId": 1,
  "destinataireNom": "Administrateur EMIT", "contenu": "Bonjour", "dateEnvoi": "2026-10-07T15:40:00", "lu": false }
```

---

## 12. Réseau social interne

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/social/publications?idAuteur=` | ETUDIANT, ADMIN | Fil d'actualité, éventuellement filtré par auteur |
| POST | `/social/publications` | ETUDIANT | Publier `{ "contenu": "..." }` |
| PUT | `/social/publications/{id}` | Auteur | Modifier |
| DELETE | `/social/publications/{id}` | Auteur, ADMIN (modération) | Supprimer |
| GET | `/social/publications/{id}/commentaires` | ETUDIANT, ADMIN | Commentaires |
| POST | `/social/publications/{id}/commentaires` | ETUDIANT | Commenter `{ "contenu": "..." }` |
| DELETE | `/social/commentaires/{id}` | Auteur, ADMIN | Supprimer un commentaire |
| GET | `/social/connexions` | ETUDIANT | Mes connexions acceptées |
| GET | `/social/connexions/demandes` | ETUDIANT | Demandes reçues en attente |
| POST | `/social/connexions` | ETUDIANT | Demander une connexion `{ "idEtudiant": 2 }` |
| PATCH | `/social/connexions/{id}/accepter` | Destinataire | Accepter |
| PATCH | `/social/connexions/{id}/refuser` | Destinataire | Refuser |
| DELETE | `/social/connexions/{id}` | L'un des deux étudiants | Supprimer la connexion |
| GET | `/social/profils/{idEtudiant}` | ETUDIANT, ADMIN | Profil public. Inclut `statutConnexionAvecMoi` |
| GET | `/social/etudiants?q=rakoto` | ETUDIANT, ADMIN | Rechercher des étudiants (nom, prénom, filière) |

**GET `/social/profils/{id}`**
```json
{ "idEtudiant": 2, "nom": "Rabe", "prenom": "Lova", "filiere": "Gestion", "niveau": "L2", "bio": "...",
  "competences": [{ "id": 38, "nom": "Communication" }], "nombreConnexions": 5, "statutConnexionAvecMoi": "ACCEPTEE" }
```

---

## 13. Notifications

Les notifications sont générées automatiquement, par exemple pour une nouvelle proposition, une validation ou un rejet, une clôture, une alerte de contrat, une demande de renouvellement, un ajout à une équipe, une tâche assignée, une demande de connexion ou un commentaire.

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/notifications` | Tous | Mes notifications |
| GET | `/notifications/non-lues` | Tous | `{ "nonLues": 2 }` |
| PATCH | `/notifications/{id}/lue` | Destinataire | Marquer comme lue |
| PATCH | `/notifications/lues` | Tous | Tout marquer comme lu |

---

## 14. Référentiels

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/competences` | Tous | Référentiel de compétences (44 créées au départ) |
| POST | `/admin/competences` | ADMIN | Ajouter `{ "nom": "Rust" }` |
| DELETE | `/admin/competences/{id}` | ADMIN | Supprimer |
| GET | `/admin/responsables` | ADMIN | Liste des responsables |
| GET | `/admin/responsables/{id}` | ADMIN | Détail |
| POST | `/admin/responsables` | ADMIN | Créer `{ "nom": "M. Randria", "email": "...", "zoneDeResponsabilite": "Informatique" }` |
| PUT | `/admin/responsables/{id}` | ADMIN | Modifier |
| DELETE | `/admin/responsables/{id}` | ADMIN | Supprimer |
| GET | `/admin/matricules` | ADMIN | Matricules validés par l'établissement (RG1) |
| POST | `/admin/matricules` | ADMIN | Ajout en masse `{ "matricules": ["EMIT001", "EMIT002"] }` (mis en majuscules, doublons ignorés) |
| DELETE | `/admin/matricules/{id}` | ADMIN | Supprimer (`409` si un compte utilise ce matricule) |

---

## 15. Tableau de bord Admin

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/admin/dashboard` | ADMIN | Indicateurs globaux |
| GET | `/admin/dashboard/projets-par-partenaire` | ADMIN | Suivi des projets par partenaire |

**GET `/admin/dashboard`**
```json
{
  "totalPartenaires": 12, "partenairesActifs": 8, "partenairesInactifs": 4,
  "totalEtudiants": 240, "etudiantsAvecCV": 180,
  "totalProjets": 30, "projetsParStatut": { "EN_ATTENTE": 3, "EN_COURS": 15, "TERMINE": 10, "REJETE": 2 },
  "avancementMoyenProjetsEnCours": 46.7,
  "totalContrats": 12, "contratsParStatut": { "ACTIF": 9, "RENOUVELLEMENT_DEMANDE": 1, "EXPIRE": 2, "RESILIE": 0 },
  "contratsExpirantBientot": 2, "alertesNonTraitees": 2, "totalEquipes": 25,
  "tachesParStatut": { "A_FAIRE": 40, "EN_COURS": 25, "TERMINE": 90 }, "tachesEnRetard": 6,
  "propositionsEnAttente": 3
}
```

**GET `/admin/dashboard/projets-par-partenaire`**
```json
[{ "idPartenaire": 1, "nomPartenaire": "TechMada", "statutPartenaire": "ACTIF", "nombreProjets": 3,
   "projetsEnCours": 2, "projetsTermines": 1, "avancementMoyen": 55.0, "noteMoyenne": 4.0,
   "projets": [ /* ProjetResponse */ ] }]
```

---

## 16. Valeurs des enums

| Enum | Valeurs |
|---|---|
| `Role` | `ADMIN`, `PARTENAIRE`, `ETUDIANT` |
| `StatutPartenaire` | `ACTIF`, `INACTIF` |
| `StatutContrat` | `ACTIF`, `RENOUVELLEMENT_DEMANDE`, `EXPIRE`, `RESILIE` |
| `StatutProjet` | `EN_ATTENTE`, `EN_COURS`, `TERMINE`, `REJETE` |
| `TypeProjet` | `PROJET`, `STAGE`, `ALTERNANCE` |
| `StatutTache` | `A_FAIRE`, `EN_COURS`, `TERMINE` |
| `TypeOffre` | `PROJET`, `STAGE` |
| `StatutConnexion` | `EN_ATTENTE`, `ACCEPTEE`, `REFUSEE` |

Les dates utilisent le format ISO : `"2026-10-07"` pour une date, `"2026-10-07T15:40:00"` pour une date et une heure.

---

## 17. Codes de réponse et erreurs

| Code | Signification |
|---|---|
| 200 / 201 / 204 | Succès / création / succès sans contenu |
| 400 | Données invalides (validation) |
| 401 | Jeton absent ou invalide, ou identifiants incorrects |
| 403 | Rôle ou propriétaire non autorisé |
| 404 | Ressource introuvable |
| 409 | **Violation d'une règle de gestion** (RG1, RG6, RG7, RG8…) ou doublon |
| 413 | Fichier CV trop volumineux |

**Format d'erreur**
```json
{
  "timestamp": "2026-10-07T15:40:00",
  "status": 409,
  "erreur": "Conflict",
  "message": "RG7 : une équipe existe déjà pour le projet « Plateforme RH »",
  "chemin": "/api/equipes",
  "details": null
}
```
Pour une erreur `400`, `details` contient les champs invalides, par exemple `{ "email": "doit être une adresse électronique syntaxiquement correcte" }`.

---

## 18. Scénario complet (curl)

```bash
B=http://localhost:8080/api
# 1. Admin : connexion + validation de matricules
ADMIN=$(curl -s -H 'Content-Type: application/json' -X POST $B/auth/login \
  -d '{"email":"admin@emit.mg","motDePasse":"Admin@123"}' | jq -r .token)
curl -s -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' \
  -X POST $B/admin/matricules -d '{"matricules":["EMIT001"]}'

# 2. Partenaire : inscription + proposition de projet
PART=$(curl -s -H 'Content-Type: application/json' -X POST $B/auth/partenaire/inscription \
  -d '{"nomEntreprise":"TechMada","contactEmail":"contact@techmada.mg","motDePasse":"secret1"}' | jq -r .token)
curl -s -H "Authorization: Bearer $PART" -H 'Content-Type: application/json' \
  -X POST $B/projets -d '{"titre":"Plateforme RH","competencesRequises":[1,2]}'

# 3. Admin : valider le projet
curl -s -H "Authorization: Bearer $ADMIN" -X PATCH $B/projets/1/valider

# 4. Étudiant : inscription par matricule, dépôt de CV, matching
ETU=$(curl -s -H 'Content-Type: application/json' -X POST $B/auth/etudiant/inscription \
  -d '{"numeroMatricule":"EMIT001","nom":"Rakoto","prenom":"Jean","email":"jean@emit.mg","motDePasse":"secret1"}' | jq -r .token)
curl -s -H "Authorization: Bearer $ETU" -F fichier=@cv.pdf $B/etudiants/me/cv
curl -s -H "Authorization: Bearer $ETU" $B/etudiants/me/matching/projets

# 5. Admin : équipe, membre, tâche
curl -s -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -X POST $B/equipes -d '{"idProjet":1,"nomEquipe":"Équipe RH"}'
curl -s -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -X POST $B/equipes/1/membres -d '{"idEtudiant":1,"role":"Dev"}'
curl -s -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -X POST $B/taches -d '{"idProjet":1,"idEtudiant":1,"titre":"API"}'

# 6. Étudiant : termine sa tâche ; Admin : clôture ; Partenaire : évalue
curl -s -H "Authorization: Bearer $ETU" -H 'Content-Type: application/json' -X PATCH $B/taches/1/statut -d '{"statut":"TERMINE"}'
curl -s -H "Authorization: Bearer $ADMIN" -X PATCH $B/projets/1/cloturer
curl -s -H "Authorization: Bearer $PART" -H 'Content-Type: application/json' -X POST $B/evaluations -d '{"idProjet":1,"note":5,"commentaire":"Excellent"}'
```
