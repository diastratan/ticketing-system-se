# SMD Ticketing

This workspace now contains two implementations:

- `src/` and the root Vite config: the original React prototype
- `frontend-angular/`: the new Angular frontend
- `backend-spring/`: the new Spring Boot backend with SQL-backed persistence

## Angular frontend

```bash
cd frontend-angular
npm install
npm start
```

The Angular app expects the backend on `http://localhost:8080`.

## Spring Boot backend

```bash
cd backend-spring
mvn -Dmaven.repo.local=../.m2 spring-boot:run
```

The backend starts with an in-memory H2 SQL database and seeded ticket data.

For PostgreSQL, run with the `postgres` profile and provide `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

```bash
cd backend-spring
SPRING_PROFILES_ACTIVE=postgres DB_URL=jdbc:postgresql://localhost:5432/ticketing DB_USERNAME=ticketing DB_PASSWORD=ticketing mvn -Dmaven.repo.local=../.m2 spring-boot:run
```

## Verification

- Backend: `mvn -Dmaven.repo.local=../.m2 test`
- Frontend code: `npx tsc -p tsconfig.app.json --noEmit`

Note: `ng build` currently crashes in this local environment with a Node malloc error during bundling, but the Angular TypeScript compile passes.
