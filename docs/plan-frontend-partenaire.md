# Plan — Portail Partenaire (Bridge · Frontend)

> Maquette frontend avec **données simulées** (mockup), prête à être branchée sur la future API REST de l'équipe back.
> Références : [`Cahier des charges`](./Digitalisation_Partenariat%20Cahier%20de%20charge.md) · diagramme de classes du projet.

---

## 1. Décisions validées

| # | Décision | Détail |
|---|---|---|
| D1 | **Rôles** | Comptes de maquette pour l'admin et le partenaire ; le rôle étudiant dispose maintenant d'une connexion par matricule et d'un accueil provisoire. Les fonctions CV et offres adaptées restent à réaliser. |
| D2 | **Espace dédié** | Routes sous `/espace-partenaire/*`, layout partenaire (sidebar spécifique), garde de rôle `ExigerRole('partenaire')` réutilisant le mécanisme `depuis`. L'espace admin reste sur `/`. |
| D3 | **Périmètre « CRUD partenariats »** | Côté portail partenaire : **fiche entreprise modifiable** (nom, secteur, téléphone, email de contact) + historique de collaboration. Pas de création/suppression de partenariats de son côté (réservé à l'admin). |
| D4 | **Pattern API simulée** | Même approche que `authentification.api.ts` : types du domaine + `attendre(ms)` + données en mémoire. Chaque module expose des fonctions `Promise` simulées (listes, détail, mutations). |
| D5 | **Langue / conventions** | Code et UI en français (existant) : dossiers `fonctionnalites/<module>`, hooks `useXxx` en anglais, alias `@/`. |

---

## 2. Types du domaine

Miroir du diagramme de classes et du dictionnaire de données. Emplacements proposés : `src/domaine/` (types + enums) et `src/fonctionnalites/<module>/api/donnees-maquette.ts` (seed).

| Entité | Attributs clés | Enum / valeurs |
|---|---|---|
| `Partenaire` | id, nomEntreprise, secteur, telephone, emailContact, statut | statut : `ACTIF` / `INACTIF` (RG2) |
| `Contrat` | id, partenaireId, intitule, dateDebut, dateFin, etat, dateDemandeRenouvellement, motifRenouvellement | etat : `ACTIF` / `RENOUVELLEMENT_DEMANDE` / `EXPIRE` / `RESILIE` |
| `Projet` | id, partenaireId, titre, description, etat, tauxAvancement, dateDebut, dateFin, dateCloture | etat : `EN_ATTENTE` / `EN_COURS` / `TERMINE` / `REJETE` |
| `Evaluation` | id, projetId, partenaireId, note (1–5), commentaire, date | — |
| `PropositionProjet` | id, partenaireId, titre, description, type, statut, dateSoumission | type : `Projet` / `Stage` · statut : `Soumise` / `Validee` / `Refusee` |
| `Message` (brouillon) | id, conversationId, expediteurId, destinataireId, contenu, dateEnvoi, lu | — |

Note : `Equipe`, `MembreEquipe`, `Tache` et `Competence*` ne sont pas modélisés côté partenaire pour l'instant — le détail projet les affiche en **lecture seule** (résumé mockup), leur gestion revenant à l'admin.

> Les valeurs d'énumération sont **alignées sur le backend Spring Boot** (source de vérité du projet) plutôt que sur les libellés du cahier des charges : `Role` (`ADMIN`/`PARTENAIRE`/`ETUDIANT`), `StatutPartenaire`, `StatutContrat`, `StatutProjet`, `StatutTache`, `TypeOffre`. En TypeScript (contrainte `erasableSyntaxOnly`), elles sont déclarées en **unions de chaînes** + tables de libellés, jamais en `enum`.

---

## 3. Navigation partenaire (sidebar)

```
📊 Tableau de bord      /espace-partenaire            vue d'ensemble + alertes
🏢 Mon entreprise       /espace-partenaire/entreprise  fiche modifiable + historique
📄 Contrats             /espace-partenaire/contrats    liste, détail, renouvellement
📁 Projets              /espace-partenaire/projets     liste + détail (avancement, équipe, tâches)
⭐ Évaluations          /espace-partenaire/evaluations évaluer un projet clôturé (RG6)
💡 Propositions         /espace-partenaire/propositions soumettre + suivi
💬 Messagerie           /espace-partenaire/messagerie  échanges avec l'admin
```

---

## 4. Pages et parcours (maquette)

### 4.1 Tableau de bord partenaire
- 4 cartes stats : contrats actifs · projets en cours · projets à évaluer · propositions en attente.
- **Alertes contrats** : liste des contrats dont `dateFin` approche (< 60 jours) — RG3.
- Graphique horizontal d'avancement des projets en cours (données maquette) + lien vers tous les projets.

### 4.2 Mon entreprise (fiche + historique)
- Fiche : nom, secteur, téléphone, email de contact, statut (lecture) — bouton **Modifier** (formulaire) — D3.
- Historique : table des collaborations passées (projets réalisés, période, évaluation).

### 4.3 Contrats
- Liste : partenaire, dates début/fin, état (badge), jours restants, alerte si proche échéance.
- Détail : informations + **« Demander un renouvellement »** → état passe à `RenouvellementDemande`, date horodatée (RG renouvellement).

### 4.4 Projets
- Liste filtrable par statut : barre de progression (`tauxAvancement`), dates, badge état.
- Détail : description, avancement, équipe (résumé lecture), tâches (résumé lecture), évaluation si clôturé.

### 4.5 Évaluations
- Les projets **Terminés non évalués** : bouton « Évaluer » → formulaire note 1–5 + commentaire (RG6 : bouton désactivé tant que le projet n'est pas clôturé).
- Historique des évaluations déjà laissées (note + commentaire + date).

### 4.6 Propositions de projet
- Formulaire : titre, description, type (Projet/Stage), compétences souhaitées (texte libre) → ajout en statut `Soumise`.
- Liste des propositions avec badge de statut (`Soumise` / `Validee` / `Refusee`).

### 4.7 Messagerie
- Deux panneaux : conversations (gauche) / fil de discussion (droite).
- Envoi d'un message à l'administration ; marquage lu.

---

## 5. Données mockup (seed)

- **Partenaire connecté** : « TechNova », secteur Technologies, statut `ACTIF`.
- **Contrats (4)** : 1 expirant dans ~30 j (➜ alerte), 1 actif, 1 arrivé à échéance, 1 en `RENOUVELLEMENT_DEMANDE`.
- **Projets (5)** : 1 `EN_ATTENTE`, 2 `EN_COURS`, 2 `TERMINE` (dont 1 non évalué et 1 évalué).
- **Propositions (3)** : 2 `Soumise`, 1 `Validee`.
- **Messagerie (1 conversation)** : ~4 messages avec l'administration.
- **Historique** : les 2 projets terminés (période + évaluations).

---

## 6. Composants UI à ajouter (`src/composants/ui/`)

| Composant | Usage |
|---|---|
| `Tableau` | tables responsive (colonnes, en-têtes, état vide) |
| `BadgeEtat` | badge coloré par statut (contrat, projet, proposition, alerte) |
| `CarteStat` | cartes de statistiques du tableau de bord |
| `Modale` | confirmations (suppression, renouvellement, évaluation) |
| `Select` / `Textarea` | complètent `Champ` pour les formulaires |
| `JaugeProgression` | barre de progression d'un projet |

---

## 7. Règles de gestion simulées

| RG | Simulation frontend |
|---|---|
| RG2 | statut partenaire `ACTIF` / `INACTIF` calculé selon l'existence de projets terminés |
| RG3 | alerte sur les contrats dont `dateFin` approche (bannière + badge sur la liste) |
| RG6 | évaluation impossible tant que le projet n'est pas `TERMINE` (bouton désactivé) |
| Renouvellement | « Demander un renouvellement » passe l'état à `RENOUVELLEMENT_DEMANDE` (horodatage) |

---

## 8. Phases de travail

1. **Fondations** : types + enums + seed de données mockup. ✅
2. **Auth** : rôle `partenaire` (remplace `collaborateur`), compte démo `partenaire@emit.mg`, garde `ExigerRole`. ✅
3. **Layout partenaire** : sidebar + routes `/espace-partenaire/*` (lazy). ✅
4. **Tableau de bord** partenaire (stats + alertes RG3). ✅
5. **Mon entreprise** (fiche modifiable + historique — D3). ✅
6. **Contrats** (liste, détail, renouvellement). ✅
7. **Projets** (liste + détail). ✅
8. **Évaluations** (RG6). ✅
9. **Propositions** de projet. ✅
10. **Messagerie**. ✅
11. **Finalisation** : lint, build, tests navigateur (parcours partenaire complet), mise à jour des README.

---

## 9. Vérifications finales

- Lint + build OK (`yarn lint && yarn build`).
- Parcours navigateur testé : projets (filtre et détail), évaluation d'un projet terminé,
  création d'une proposition avec compétences et envoi d'un message à l'administration.
- À compléter en phase 11 : parcours complet de bout en bout et vérification du cloisonnement
  des rôles sur l'ensemble des pages.
- Garde de rôle : un admin ne peut pas accéder à `/espace-partenaire/*` (redirection) et inversement.