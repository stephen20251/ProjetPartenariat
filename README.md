# Bridge

Digitalisation des partenariats EMIT : gestion sécurisée des partenaires, conventions et documents.

## Structure du dépôt

- [`frontend/`](frontend/) — Application web « Bridge » (React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router v8).

## Démarrage rapide

```bash
cd frontend
yarn install
yarn dev
```

L'authentification utilise le backend par défaut. Démarrez PostgreSQL et Spring
Boot en suivant [le guide backend](backend/README.md), puis le frontend. Vite
proxyfie `/api` vers `http://localhost:8080`. Pour utiliser les comptes simulés,
réglez `VITE_MODE_MAQUETTE=true` dans `frontend/.env.local`.

Voir le [README du frontend](frontend/README.md) pour l'architecture, le routage sécurisé et les conventions.