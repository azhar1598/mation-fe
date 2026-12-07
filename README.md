# Social ops hub

**The only admin UI** for your consumer brands and social surfaces — **PodVerdict**, **Duo**, and whatever you add next.

Operators sign in here. Public apps (`frontend/` for PodVerdict, Duo’s site, etc.) are **product-only**; `/admin` on those sites redirects to this hub.

This app is **frontend only**. Every brand profile talks to the **same API** (`NEXT_PUBLIC_API_URL`). You switch brand inside the dashboard; each profile keeps its **own admin key** in the browser (`hub-admin-key:<profileId>`).

```
        ┌─────────────────────┐
        │  admin-hub (:3001)  │  ← profile switcher + ops UI
        └──────────┬──────────┘
                   │  NEXT_PUBLIC_API_URL
                   ▼
           shared backend (:5055)
           /api/admin/*  (per-brand data on server)

   podverdict.com   duo.app   …  (public sites, no admin)
```

## Run locally

```bash
cd admin-hub
pnpm install
pnpm dev
```

Also start **PodVerdict backend** (`5055`) and **PodVerdict frontend** (`3000`) if you need the public analyzer. Open the hub at **http://localhost:3001**.

| URL | What |
|-----|------|
| http://localhost:3001 | Opens dashboard (default ready brand) |
| http://localhost:3001/p/podverdict/scorecards | PodVerdict ops — switch brand in sidebar |
| http://localhost:3001/p/duo | Duo (setup) |
| http://localhost:3001/p/nor-hedayah/studio | Nor.Quran.313 post studio |

`http://localhost:3000/admin` redirects to the hub (see `frontend/middleware.ts`).

## Env (`.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:5055
```

Each profile stores its **admin secret** in the browser under `hub-admin-key:<profileId>` (not separate API URLs).

On **PodVerdict backend**, set `ADMIN_HUB_URL` to this origin (OAuth callbacks return to `/p/podverdict/connections` on the hub).

## Shared vs per-brand

| Layer | Hub | Per brand (PodVerdict, Duo, …) |
|-------|-----|--------------------------------|
| Operator UI, profile switch | ✅ only here | — |
| Profile-specific screens | ✅ under `/p/<brand>/…` | Reuse or slim nav per product |
| REST API origin (env) | ✅ one `NEXT_PUBLIC_API_URL` | Server routes / data per brand |
| Meta / LinkedIn OAuth apps | — | ✅ Own credentials; callbacks → hub |
| Social publish, queue, log | — | ✅ Same *patterns*, separate data |

## Add a brand (e.g. Duo)

1. Add Duo handlers on the **same** backend (`/api/admin/*` contract).
2. Copy or slim `profiles/podverdict/` → `profiles/duo/`.
3. Add routes under `app/p/duo/…`, set `ready: true` in `profiles/duo/module.tsx`.
4. Register Duo in `hub/registry.ts` (already listed).
5. OAuth callbacks still use `ADMIN_HUB_URL` on the backend (e.g. `/p/duo/connections`).

## Legacy duplicate UI

`frontend/components/podverdict/admin/` is **deprecated** — kept temporarily for reference; traffic is redirected to this hub.