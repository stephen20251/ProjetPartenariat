# Bridge — Frontend

Application **Bridge** : digitalisation des partenariats EMIT. Interface web moderne construite avec **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **React Router v8** et **Lucide** (icônes).

## Démarrage

L'authentification utilise l'API réelle par défaut. Démarrez d'abord PostgreSQL
et le backend (voir [`../backend/README.md`](../backend/README.md)), puis lancez
le frontend :

```bash
yarn install
yarn dev          # serveur de développement (http://localhost:5173)
yarn build        # build de production (dossier dist/)
yarn lint         # vérification statique (oxlint)
yarn preview      # prévisualisation du build
```

Le serveur Vite transmet automatiquement les requêtes `/api` au backend local
sur `http://localhost:8080`. Le compte administrateur de développement créé par
le backend est `admin@emit.mg` / `Admin@123`.

## Comptes de démonstration (mode maquette)

Ces comptes sont réservés à l'environnement de démonstration local ; ils ne sont
pas affichés sur la page de connexion.

| Rôle | Identifiant | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin@emit.mg` | `admin123` |
| Partenaire | `partenaire@emit.mg` | `partenaire123` |
| Étudiant (matricule) | `EMIT001` | `etudiant123` |

Après connexion, chaque rôle est envoyé vers son espace dédié.

## Espace étudiant (`/espace-etudiant`)

Branché sur l'API réelle (indisponible en mode maquette, un message l'indique).

| Page | Route | Fonctionnalités | Endpoints |
| --- | --- | --- | --- |
| Tableau de bord | `/espace-etudiant` | Rappel de dépôt de CV, indicateurs, meilleures recommandations, prochaines tâches, équipes | `/etudiants/me`, matching, `/taches/mes-taches`, `/equipes` |
| Mon profil & CV | `/profil` | Modification du profil et de la bio, dépôt du CV (PDF/TXT, 5 Mo, glisser-déposer), consultation du CV, compétences détectées, déclaration manuelle des compétences | `/etudiants/me`, `/etudiants/me/cv`, `/etudiants/me/competences`, `/competences` |
| Opportunités | `/opportunites` | Projets et offres compatibles avec score (RG4), compétences acquises et à développer, catalogue des offres filtrable, fiche détaillée | `/etudiants/me/matching/*`, `/offres`, `/projets/{id}` |
| Projets | `/projets` | Projets en cours et terminés, filtre « Mes projets », avancement | `/projets` |
| Mes équipes | `/equipes` | Membres, rôles, avancement et tâches de l'équipe | `/equipes`, `/taches?idProjet=` |
| Mes tâches | `/taches` | Tableau À faire / En cours / Terminé (RG5), changement de statut, retards | `/taches/mes-taches`, `PATCH /taches/{id}/statut` |
| Messagerie | `/messagerie` | Conversations avec l'administration et les étudiants connectés, non-lus | `/messages/*` |
| Réseau social | `/reseau` | Fil, publication/modification/suppression, commentaires, demandes de connexion, recherche d'étudiants, profils publics | `/social/*` |

Le centre de notifications est aussi affiché dans l'espace étudiant.

La page d'inscription permet de choisir entre les profils étudiant et partenaire.
Pour un étudiant, matricule, prénom, nom, adresse email valide et mot de passe
(6 caractères minimum) sont requis ; filière et niveau sont facultatifs. La
maquette accepte uniquement `EMIT002` et `EMIT003` s'ils ne sont pas déjà utilisés.
Pour un partenaire, le nom d'entreprise, l'email de contact et le mot de passe
(6 caractères minimum) sont requis ; secteur, téléphone, adresse et description
sont facultatifs. La confirmation du mot de passe est contrôlée côté frontend.

Le mode maquette conserve les comptes et inscriptions simulés ci-dessus.
Activez-le dans `frontend/.env.local` avec `VITE_MODE_MAQUETTE=true`. En mode
API, les connexions par email utilisent `/auth/login`, celles par matricule
`/auth/etudiant/login`, et les inscriptions appellent les endpoints backend
correspondants. La session JWT est conservée dans `localStorage` (`emit.session`)
jusqu'à son expiration.
La demande « mot de passe oublié » reste en attente de l'endpoint de réinitialisation
de l'équipe backend ; le formulaire n'affiche pas de fausse confirmation d'envoi.

## Architecture

```
src/
├── app/                 # Point d'entrée : App, fournisseurs globaux, routeur
├── composants/          # Composants réutilisables
│   ├── ui/              #   Bouton, Carte, Champ, Etiquette, chargement
│   └── miseEnPage/      #   EnveloppeApp (layout de la zone protégée)
├── fonctionnalites/     # Modules métier (architecture par fonctionnalité)
│   ├── authentification #   types, API, contexte, gardes de routes, page de connexion
│   ├── tableauDeBord/   #   pages du tableau de bord
│   ├── profil/          #   page « Mon profil »
│   └── portailPartenaire/#   entreprise, contrats, projets, évaluations,
│                           propositions et messagerie (API simulées)
├── pages/               # Pages transverses (404, erreur)
├── config/              # Configuration (variables d'environnement)
├── lib/                 # Utilitaires (cn, …)
├── main.tsx             # Bootstrap
└── index.css            # Thème Tailwind (palette brand)
```

## Routage sécurisé

Toutes les routes sont déclarées dans `src/app/routeur.tsx` :

- **`ExigerAuthentification`** protège la zone active : visiteur anonyme → redirection
  vers `/connexion` avec mémorisation de la page d'origine (retour automatique après connexion).
- **`ExigerInvite`** réserve `/connexion` aux anonymes et redirige les utilisateurs
  déjà connectés vers le tableau de bord.
- **Chargement paresseux** (`lazy`) : chaque page est un chunk séparé, téléchargé à la première visite.
- **`errorElement`** intercepte les erreurs de rendu, route `*` → page 404.
- Session **restaurée immédiatement au rechargement** depuis `localStorage`, sans écran d'attente artificiel.

### Ajouter une route protégée

```tsx
// dans src/app/routeur.tsx, sous la branche protégée
{
  path: 'partenaires',
  lazy: async () => {
    const module = await import('@/fonctionnalites/partenaires/pages/PagePartenaires')
    return { Component: module.default }
  },
}
```

Les modules métier suivent le modèle `fonctionnalites/`: `api/`, `contexte/`,
`composants/`, `pages/`, `types.ts` selon leurs besoins.

L'administrateur peut gérer les matricules autorisés sur `/matricules`. La
liste est chargée depuis `GET /api/admin/matricules`; l'ajout en masse et la
suppression utilisent les endpoints du backend. Un matricule marqué comme
utilisé ne peut pas être supprimé.

### Chargements des pages

Les pages du portail partenaire conservent leur titre et leur structure pendant
la récupération des données, avec des squelettes localisés plutôt qu’un écran
plein de chargement. Les formulaires restent visibles quand les données de liste
chargent. Les API de maquette renvoient désormais leurs données sans délai
artificiel ; les indicateurs d’action restent réservés aux opérations qui
attendent réellement une API. Pour une API distante, afficher l’état de
chargement dans la seule zone dépendante des données, conserver les données
déjà affichées lors d’un rafraîchissement et présenter les erreurs explicitement.

## Conventions

- **Interface et code en français** ; noms de hooks `useXxx` et termes techniques
  (Router, Provider, API) conservés en anglais.
- **Typographie globale : Inter**, chargée depuis Google Fonts et appliquée à
  toute l'interface.
- **Imports via l'alias `@`** → `src` (`@/composants/ui/Bouton`).
- **Variables d'environnement** préfixées `VITE_` (voir `.env.example`).

## Configuration

| Variable | Défaut | Description |
| --- | --- | --- |
| `VITE_URL_API` | `/api` | URL de base du backend |
| `VITE_MODE_MAQUETTE` | `false` | Passez à `true` pour utiliser les données simulées |