# nodefun

A minimal full-stack starter: a React + Vite (TypeScript) front end and a
[Hono](https://hono.dev) API that runs on **Cloudflare Workers**, wired
together with npm workspaces and type-safe end-to-end via Hono's RPC client.

## Layout

```
.
├── server/   Hono API (TypeScript, Cloudflare Worker)
└── client/   React + Vite app (TypeScript)
```

The client imports `AppType` from the worker and uses `hc<AppType>()`, so API
routes, params and JSON bodies are checked against the server at compile time.

## Requirements

- Node.js 20+ (developed on 26)
- npm 10+
- A Cloudflare account (for `deploy`; local dev needs no login)

## Getting started

```sh
npm install
npm run dev
```

- API (workerd): http://localhost:8787
- Web: http://localhost:5173 (Vite proxies `/api` to the Worker)

## Scripts

Run `make` (default target `help`) for the common tasks:

```sh
make dev        # API (workerd) + web dev server together
make dev-server # API only, on :8787
make dev-client # web dev server only, on :5173
make build      # type-check and build both packages
make deploy     # deploy the Worker to Cloudflare
```

Or call npm directly:

| Command              | Description                                      |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | Run API + web dev servers together               |
| `npm run dev:server` | Run the Worker with `wrangler dev`               |
| `npm run dev:client` | Run the Vite dev server                          |
| `npm run build`      | Dry-run bundle the Worker and build the web app  |
| `npm run deploy`     | Deploy the Worker (`wrangler deploy`)            |
| `npm run typecheck`  | Type-check both packages without emitting        |

## Deploying

The front end can be hosted as static assets on Cloudflare Pages; set
`VITE_API_URL` to the deployed Worker origin at build time (or route `/api`
to the Worker via a Pages function so it stays same-origin):

```sh
cd server && npm run deploy          # → https://nodefun-api.<subdomain>.workers.dev
cd ../client && VITE_API_URL='' npm run build
```

## API

| Method | Path             | Description      |
| ------ | ---------------- | ---------------- |
| GET    | `/api/health`    | Liveness probe   |
| GET    | `/api/todos`     | List todos       |
| POST   | `/api/todos`     | Create a todo    |
| PATCH  | `/api/todos/:id` | Update text/done |
| DELETE | `/api/todos/:id` | Delete a todo    |

Bodies are validated with `zod` via `@hono/zod-validator`. Data is in-memory
and per-isolate; swap in D1, KV or a Durable Object before relying on it.
