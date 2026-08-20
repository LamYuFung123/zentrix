# Deploying to Render (Docker)

This repo builds as a single Docker image: the React client is compiled with
Vite, and the resulting static files are served by the same Express server
that handles `/api/*`. One container, one Render service, one URL — no CORS
needed between client and server in production.

## How the image is built

`Dockerfile` is a two-stage build:

1. **client-builder** — installs `client/` deps and runs `vite build`.
2. **final stage** — installs `server/` production deps, copies the server
   source, and copies the client's build output into `./public`, which
   `server.js` now serves via `express.static` (with a SPA fallback to
   `index.html` for client-side routes).

## Deploy options

### Option A — Blueprint (`render.yaml`), recommended
1. Push this repo (including `Dockerfile`, `.dockerignore`, `render.yaml`) to GitHub/GitLab.
2. In the Render dashboard: **New → Blueprint**, point it at the repo.
3. Render reads `render.yaml` and creates the web service automatically.
4. Fill in the env vars flagged `sync: false` (see list below) when prompted.

### Option B — Manual web service
1. **New → Web Service**, connect the repo.
2. Runtime: **Docker**. Leave Dockerfile path as `./Dockerfile` (repo root).
3. Add the environment variables listed below.
4. Deploy.

Render automatically sets `PORT` and routes traffic to it — `server.js`
already reads `process.env.PORT`, so no changes are needed there.

## Required environment variables

Set these in the Render dashboard (Environment tab), **not** in a committed
`.env` file — `.dockerignore` deliberately excludes `.env` from the image.

| Variable | Notes |
|---|---|
| `MONGO_URI` | Your Atlas connection string. Network Access is already open per your setup. |
| `APP_BASE_URL` | Your Render service URL, e.g. `https://sfg.onrender.com` (fill in after first deploy). Used for links in emails and CORS. |
| `AUTH_TOKEN_SECRET` | Random secret for signing auth tokens. |
| `MANAGE_TOKEN_SECRET` | Random secret for booking-management tokens. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Outgoing mail (booking reminders / invites). |
| `EMAIL_FROM` | From-address for outgoing mail. |
| `PRIMARY_BROKER_EMAIL` | Recipient for broker notifications. |

`NODE_ENV=production` is already set inside the Dockerfile.

## Build-time client variable

`VITE_API_URL` is baked into the client bundle at *build* time (Vite env
vars aren't available at runtime in the browser). It defaults to `""` in the
Dockerfile, which makes the client call the API via relative paths like
`/api/bookings` — correct for this same-origin, single-container setup. You
only need to override it if you ever split the client and server into two
separate Render services.

## Local sanity check before pushing

```bash
docker build -t sfg .
docker run --rm -p 5050:5050 --env-file server/.env -e PORT=5050 sfg
```

Then open http://localhost:5050 — it should serve the built React app, with
`/api/*` handled by the same process.
