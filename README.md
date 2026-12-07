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

### Connect Instagram for Nor.Quran.313

If you already have an **Instagram Login** token with `instagram_business_basic` or a **Facebook Business** token assigned to the Instagram account, set `NOR_QURAN_INSTAGRAM_ACCESS_TOKEN` in the backend environment and restart the backend. In **Nor.Quran.313 → Connections**, unlock admin to verify the account. This method does not use Supabase connection storage or start a new OAuth login. To switch methods, remove that environment variable and restart the backend.

Otherwise, use Facebook Login for Business:

1. In the backend repository, run `sql/nor_quran_meta_connection.sql` in Supabase.
2. Set `NOR_QURAN_META_APP_ID`, `NOR_QURAN_META_CONFIG_ID`, `NOR_QURAN_META_APP_SECRET`, and `NOR_QURAN_META_REDIRECT_URI` in the backend environment. Keep the app secret on the backend. Set `NOR_QURAN_INSTAGRAM_USERNAME` only if the expected account differs from `nor.quran.313`.
3. In the Meta app, add the **exact** `NOR_QURAN_META_REDIRECT_URI` to Valid OAuth Redirect URIs. Use `https://<backend-host>/api/oauth/nor-hedayah/meta/callback` in production. Do not remove the Mation callback if another integration uses it.
4. Configure Facebook Login for Business to issue a **user access token** and grant access to the Facebook Page linked to the Instagram professional account. Include `pages_show_list`, `pages_read_engagement`, and `instagram_basic`; add the appropriate publishing permissions if you plan to use this connection for sending posts.
5. In the hub, switch to **Nor.Quran.313 → Connections**, unlock admin, and choose **Connect Instagram**. Meta exchanges the authorization code for a token on the backend; an existing Instagram token is not needed. This login does not authorize Threads.

### Publish from Post Studio

Choose **Feed post**, **Square**, or **Story**, then select **Publish to Instagram → Publish now**. Feed and square images use the draft caption, hashtags, and optional alt text. Instagram Stories are image-only and require an eligible Business account.

Click **Create Reel** to open the **Caption** tab with the Reel canvas selected. The music picker sits below the caption. Unlock admin, choose **Music** or **Original sounds**, then browse, search, or load more results. Click a track’s **Preview** to listen without selecting it. The catalog requires a Facebook Business connection. It differs from the Instagram app’s library, and some tracks don’t have a preview.

Use **Preview Reel** to play a 10-second draft preview with the selected audio when available. **Publish Reel** opens a separate confirmation with the selected track and caption. Confirming renders your card as a 10-second vertical video, includes your caption and hashtags, and also shares the Reel to the feed. Without a selected track, the Reel is silent.

The backend stages JPEGs and MP4s in the private `nor-quran-instagram` and `nor-quran-instagram-reels` Supabase Storage buckets (created when first used) and gives Meta signed URLs valid for one hour. The Reel renderer uses the backend’s bundled FFmpeg or `PODVERDICT_FFMPEG` when configured. Staged media is deleted after publishing or a definitive failure; files left by abandoned sessions can be removed after the hour. If publishing is interrupted while Meta processes the Reel, use **Retry publish** in the same browser tab to check the original upload. Token mode requires the appropriate Meta publish permission (`instagram_content_publish` or `instagram_business_content_publish`).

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