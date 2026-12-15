# nodefun

A minimal full-stack starter: React + Vite (TypeScript) front end and an
Express (TypeScript) backend, wired together with npm workspaces.

## Layout

```
.
├── server/   Express API (TypeScript, ESM)
└── client/   React + Vite app (TypeScript)
```

## Requirements

- Node.js 20+ (developed on 26)
- npm 10+

## Getting started

```sh
npm install
npm run dev
```

- API: http://localhost:3001
- Web: http://localhost:5173 (Vite proxies `/api` to the API)

## Scripts

| Command             | Description                                   |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Run API + web dev servers together            |
| `npm run dev:server`| Run the API with `tsx watch`                  |
| `npm run dev:client`| Run the Vite dev server                       |
| `npm run build`     | Type-check and build both packages            |
| `npm start`         | Run the compiled API (`server/dist`)          |
| `npm run typecheck` | Type-check both packages without emitting     |

## API

| Method | Path             | Description            |
| ------ | ---------------- | ---------------------- |
| GET    | `/api/health`    | Liveness probe         |
| GET    | `/api/todos`     | List todos             |
| POST   | `/api/todos`     | Create a todo          |
| PATCH  | `/api/todos/:id` | Update text/done       |
| DELETE | `/api/todos/:id` | Delete a todo          |

Data is in-memory; restart clears it.
