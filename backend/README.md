# EMIT – Backend Plateforme de Gestion des Partenariats

Spring Boot 3.5 · Java 21 · PostgreSQL · JWT · Swagger

## Démarrage

1. **Base de données** – au choix :
   - Docker : `docker compose up -d` (crée `emit_partenariat`, user/mdp `postgres`/`postgres`)
   - PostgreSQL local : `CREATE DATABASE emit_partenariat;`
2. **Lancer** (Maven n'a pas besoin d'être installé, le wrapper est fourni) :
   ```bash
   DB_USERNAME=postgres DB_PASSWORD=votre_mdp ./mvnw spring-boot:run
   ```
   Sous Windows PowerShell, utilisez :
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
3. API : `http://localhost:8080/api` – Swagger UI : `http://localhost:8080/swagger-ui.html`

Les tables sont créées automatiquement (`ddl-auto: update`). Au premier démarrage sont créés :
- le compte admin `admin@emit.mg` / `Admin@123` (à changer via `ADMIN_EMAIL` / `ADMIN_PASSWORD`) ;
- un référentiel de 44 compétences (Java, React, SQL, …) utilisé par le matching.

## Variables d'environnement

| Variable | Défaut | Rôle |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5434/emit_partenariat` | URL JDBC (port hôte exposé par Docker Compose) |
| `DB_USERNAME` / `DB_PASSWORD` | `postgres` / `postgres` | Identifiants BD |
| `JWT_SECRET` | (valeur de dev) | Clé HMAC ≥ 32 caractères — **à changer en production** |
| `JWT_EXPIRATION_MINUTES` | `1440` | Durée de validité du jeton |
| `CV_DIR` | `./uploads/cv` | Dossier de stockage des CV |
| `CONTRAT_ALERTE_JOURS` | `30` | RG3 : délai d'alerte avant expiration |
| `CORS_ORIGINS` | `localhost:3000,4200,5173` | Origines front autorisées |
| `SERVER_PORT` | `8080` | Port HTTP |

## Tests

```bash
./mvnw test
```
Tests unitaires des fonctions critiques (§8 du CDC) : matching CV, statut partenaire (RG2), taux d'avancement, droits de messagerie.

## Documentation

- [../docs/API.md](../docs/API.md) – liste complète des endpoints
- [../docs/DIAGRAMME_CLASSES.md](../docs/DIAGRAMME_CLASSES.md) – diagramme de classes

## Structure

```
src/main/java/com/emit/partenariat
├── config/        Sécurité, Swagger, données initiales
├── security/      JWT, utilisateur courant
├── entity/        Entités JPA (tables)
├── enums/         Statuts et rôles
├── repository/    Spring Data JPA
├── dto/           Requêtes / réponses (records)
├── service/       Règles de gestion RG1..RG8, matching
├── controller/    Endpoints REST
├── scheduler/     Vérification quotidienne des contrats (RG3)
└── exception/     Gestion centralisée des erreurs
```
