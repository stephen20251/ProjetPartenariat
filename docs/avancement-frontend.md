# Avancement — Frontend « Bridge » (Portail Partenaire)

> Récapitulatif de ce qui est **terminé** à ce jour. Le plan détaillé et les phases
> restantes sont dans [`plan-frontend-partenaire.md`](./plan-frontend-partenaire.md).
>
> Dernière mise à jour : 8 octobre 2026.

---

## 1. Contexte

Frontend **React 19 + Vite + TypeScript + Tailwind** de la plateforme de digitalisation
des partenariats **EMIT** (`emit.mg`). Il fonctionne pour l'instant avec des **données
maquette** (API simulée), prêtes à être remplacées par le backend Spring Boot existant.

- Code et UI en français ; hooks `useXxx` et termes techniques en anglais.
- Contrainte TypeScript : `erasableSyntaxOnly` + `verbatimModuleSyntax`
  → **pas d'`enum` TS** (unions de chaînes + `as const`), imports `import type`.
- React Router v8 : routes `lazy` basées sur l'export `default`.

---

## 2. Décisions validées

| # | Décision |
|---|---|
| D1 | Rôles `administrateur`, `partenaire` et `etudiant` avec accueil dédié ; compte étudiant de maquette `EMIT001` / `etudiant123`. Les fonctions métier étudiant (CV, offres et matching) restent à réaliser. |
| D2 | Espace partenaire dédié `/espace-partenaire/*`, garde `ExigerRole('partenaire')`, layout propre. |
| D3 | « Mon entreprise » = fiche modifiable + historique (pas de CRUD partenariats côté partenaire). |
| D4 | API simulée : `attendre()` + store mutable `etat-maquette.ts`, types dans `src/domaine/`. |
| D5 | **Enums alignés sur le backend Spring Boot** (source de vérité), et non les libellés du cahier des charges. |
| — | Auth : login + zone protégée, session `localStorage` (`emit.session`). Palette Bridge basée sur `#8bc5ec`, logo `public/emit-bridge.png`. |

---

## 3. Phases terminées

### ✅ Phase 1 — Fondations
- `src/domaine/` : types `Partenaire`, `Contrat`, `Projet`, `Evaluation`,
  `PropositionProjet`, `Message` + tables de libellés.
- `src/lib/attendre.ts`, seed `donnees-maquette.ts`, store `etat-maquette.ts`.

### ✅ Phase 2 — Authentification / rôle `partenaire`
- Le rôle `partenaire` remplace `collaborateur` ; compte de démonstration dédié.
- Garde `ExigerRole` réutilisant la redirection `depuis`.

### ✅ Phase 3 — Layout & routes partenaire
- `EnveloppePartenaire` (sidebar spécifique, logo, menu, utilisateur cliquable).
- Routes `/espace-partenaire/*` (lazy) ; cloisonnement admin ⇄ partenaire vérifié.

### ✅ Phase 4 — Tableau de bord partenaire
- 4 cartes stats (contrats actifs, projets en cours, projets à évaluer,
  propositions en attente).
- Alertes RG3 (contrats proches de l'échéance) + projets en cours avec avancement.
- Graphique horizontal d'avancement de tous les projets en cours, basé sur les données maquette.

### ✅ Phase 5 — Mon entreprise
- Fiche entreprise **modifiable** (nom, secteur, téléphone, email) + historique
  des collaborations (projets terminés, période, évaluation — RG6).

### ✅ Phase 6 — Contrats
- Liste triée avec badges d'état et échéance (« Expire dans N jours », alerte RG3).
- Détail (dates, échéance, demande) + **« Demander un renouvellement »**
  → état `RENOUVELLEMENT_DEMANDE` horodaté, avec motif facultatif.
- Contrats `EXPIRE` / `RESILIE` : renouvellement indisponible.

### ✅ Phase 7 — Projets
- Liste des projets filtrable par état, progression et détail en lecture seule.
- Résumé mockup de l'équipe et des tâches sur les projets concernés.

### ✅ Phase 8 — Évaluations
- Note de 1 à 5 et commentaire pour un projet `TERMINE` non encore évalué.
- Historique consultable ; la règle RG6 est également vérifiée dans l'API simulée.

### ✅ Phase 9 — Propositions
- Soumission de propositions de projet ou de stage avec compétences souhaitées.
- Suivi de statut et motif de refus éventuel.

### ✅ Phase 10 — Messagerie
- Conversation avec l'administration, envoi de messages et marquage des messages reçus comme lus.

---

## 4. Alignement backend (API simulée)

| Entité | États (alignés backend) |
|---|---|
| Partenaire | `ACTIF` · `INACTIF` (RG2) |
| Contrat | `ACTIF` · `RENOUVELLEMENT_DEMANDE` · `EXPIRE` · `RESILIE` |
| Projet | `EN_ATTENTE` · `EN_COURS` · `TERMINE` · `REJETE` |

Points de branchement prévus : `GET /partenaires/me`, `GET /partenaires/me/historique`,
`POST /projets` (une proposition partenaire = projet `EN_ATTENTE`), etc.
Base cible : `http://localhost:8080/api`, JWT `Authorization: Bearer`.

---

## 5. Composants UI disponibles (`src/composants/ui/`)

`Bouton`, `Carte`, `CarteStat`, `Champ`, `Etiquette`, `ZoneDeTexte`,
`BadgeEtat`, `Tableau`, `IndicateurChargement`.

---

## 6. Vérifications

- `yarn lint` (oxlint) + `yarn build` (tsc + vite) : **OK**.
- Parcours navigateur testé : connexion partenaire → tableau de bord → mon entreprise
  → contrats (sélection, demande de renouvellement, état mis à jour).

---

## 7. Reste à faire

- **Phase 11** — Finalisation : parcours complet sur tous les modules, mise à jour complémentaire de la documentation.

---

## 8. Notes

- `public/emit-bridge.png` et `public/illustration/hola.gif` sont utilisés par le frontend.
- `public/SaaS Meeting.webm` n'est pas utilisé par les pages actuelles.