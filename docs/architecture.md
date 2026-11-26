# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep React views focused on rendering and route-level state. Use a shared API client for Vite-relative `/api` requests, with loading, empty, and accessible error states for every capability.
- Logic tier decision: Implement the Express routes as the single API boundary. Keep ID validation and not-found/bad-request responses in route handlers or small services, while keeping Mongo persistence in Mongoose models.
- Data tier decision: Enforce required relationships and fields in Mongoose schemas, default team members to an empty array, and preserve sentinels while making seed fixtures deterministic and idempotent.
- Activity tracking approach: Validate `userId` and `teamId` as MongoDB ObjectIds and as existing records before creating an activity. Store the resolved user/team IDs, submitted type and minutes, computed positive points, and an `occurredAt` timestamp; return deliberate 4xx responses for invalid input.
- Team management approach: Require `name` and `mascot`, default `members` to `[]`, preserve submitted members, and expose team names and mascots in both create and list responses.
- Leaderboard approach: Aggregate activity `points` by team, resolve team names, sort descending by total points, and assign a 1-based rank in the returned leaderboard order.
- Workout suggestions approach: Resolve the user by email, infer the recommendation focus from the user's fitness goal or recent activity pattern, select matching workouts, and add an explanatory reason. Return a 4xx response for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Meaning: Verifies Mongoose validation and idempotent seed behavior before API work begins.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Meaning: Verifies activity/team CRUD, deliberate invalid-ID responses, leaderboard aggregation/ranking, and workout matching after the data layer is stable.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Meaning: Verifies route rendering, API requests, loading states, empty states, and accessible API failure alerts.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Meaning: Verifies Express and Mongoose TypeScript compiles without errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Meaning: Verifies React, route, test-adjacent, and Vite configuration types and production bundling.
