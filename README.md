# Twitch Interactive Voting Overlay (MVP)

This repository is scaffolded as a monorepo:

- `client/` - Vite + React control panel and overlay views
- `server/` - backend poll engine, REST API, Socket.io, Twitch bot integration
- `shared/` - shared contracts/types package placeholder

## Quick Start

Install workspace dependencies:

```bash
npm install
```

Run backend:

```bash
npm run dev:server
```

Run frontend in another terminal:

```bash
npm run dev:client
```

Frontend:
- Control panel: `http://localhost:5173/`
- Overlay page for OBS browser source: `http://localhost:5173/overlay`

## Backend Only Quick Start

```bash
cd server
npm install
npm run dev
```

Backend defaults to `http://localhost:4000`.

### Useful Scripts

- `npm run dev` - start backend in watch mode
- `npm run typecheck` - run strict TypeScript checks
- `npm run test` - run unit tests
- `npm run build` - compile to `dist/`

### Poll API Endpoints

- `GET /health`
- `GET /api/poll`
- `POST /api/poll/create`
- `POST /api/poll/start`
- `POST /api/poll/vote`
- `POST /api/poll/end`
- `POST /api/poll/reset`
