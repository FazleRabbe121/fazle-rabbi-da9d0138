# Fazle Rabbi — Personal Brand Website & Private Recipe Dashboard

Public portfolio for a professional Bartender, Barista and Mixologist, plus an owner-only cocktail recipe vault.

- **Stack:** TanStack Start (React 19 + TypeScript), Tailwind CSS v4, Lovable Cloud (Postgres, Auth, Storage).
- **Public:** `/` (all portfolio sections), `/login`, `/reset-password`.
- **Private:** `/dashboard` — the private recipe book. Sign in / create account first, then a 4-digit passcode screen. Every account sees only its own recipes, and only after the backend has verified the passcode for that account (Row Level Security).

## Local setup

```bash
bun install          # or npm install
cp .env.example .env # if you are not running inside Lovable
bun run dev          # http://localhost:8080
bun run test         # unit tests (calculators, scaling)
```

### Environment variables (public values only)

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Backend URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public anon/publishable key (safe for the browser) |
| `VITE_BASE_PATH` | Base path, default `/`. Use `/<repo>/` for GitHub Pages project sites |
| `STATIC_SPA` | `true` builds a static single-page shell (used by the GitHub Pages workflow) |

No secret keys are used in the frontend. All access control lives in the database.

## Backend setup (one time)

Database tables, roles, policies and the private `recipe-images` bucket are already created by the migration in `drizzle/migrations`.

1. **Passcode gate:** `/dashboard` (the "Recipes" menu link) asks you to sign in, then shows *Private Recipe Book* and asks for the 4-digit passcode. The passcode is checked by the backend (`unlock_private_area` in the database), never in the browser: no passcode or hash ships in the frontend. The backend remembers that the account passed, and recipe, picture and ZENVIK data rules require it. The browser only remembers (sessionStorage) that this session already asked, so a new session asks again. `/zenvik-agent` uses the same gate.
2. **Sign-up is open:** `/login` has *Sign in* and *Create account* tabs plus *Forgot password*. New accounts confirm their email before signing in. Add your site URL (and `https://<user>.github.io/<repo>/`) to the auth redirect URLs.
3. **Per-account recipes:** each recipe row has `user_id` (default `auth.uid()`); RLS allows select/insert/update/delete only on your own rows. Images live in the private `recipe-images` bucket under a folder named with your user id, and RLS only allows your own folder. Categories are readable by any signed-in user. Contact messages stay admin-only (`user_roles` + `has_role`).
4. **Drink pictures:** `src/components/recipes/DrinkPicture.tsx` draws each drink as SVG from glassware, ice, garnish and ingredients (rules in `src/lib/drink.ts`) — no AI or external service. It appears in the form, cards, detail, print and PDF. Pick a colour in the form to override the automatic one.

Security model: roles are stored in `user_roles` (never on a profile), checked through the security-definer function `has_role(uid, 'admin')`. `contact_messages` allows public insert only (no public read), with a database trigger that rate-limits submissions; the form also has a honeypot field, a minimum fill time and a per-browser cooldown.

## Editing content

All text (bio, experience, skills, certifications, highlights, contact details, social links) lives in **`src/content/site.ts`**. Search for `[PLACEHOLDER]`.

### Hero video
Put your video at **`public/hero.mp4`** (H.264 MP4, ideally < 8 MB, 1920×1080, no audio). The path is defined once in `src/lib/media.ts` (`HERO_VIDEO_SRC`). If the file is missing, the poster image is shown automatically.

### CV and images
- CV: replace `public/Fazle-Rabbi-CV.pdf` (keep the file name).
- Photos: replace files in `src/assets/` keeping the same names, or change the imports at the top of `src/content/site.ts` (gallery items, signature cocktails, hero poster). The About/Contact portrait is hosted media: replace it with `lovable-assets create --file <your-photo> --filename fazle-rabbi-portrait.jpg > src/assets/fazle-rabbi-portrait.jpg.asset.json`.
- SEO: set `siteUrl` in `site.ts`, and update the domain in `public/robots.txt` and `public/sitemap.xml`.

### Venue logos
Employer logos live in **`public/logos/`** and are referenced from `src/content/site.ts`:
- `experience[].logos` — shown on each job in the Experience timeline (a job can carry more than one, e.g. Epsilon Restro Bar + Gazebo Mare).
- `venues[].logo` — shown in the static "Where I have worked" logo wall; `trainedWith[].logo` in the row below it.

To add one: drop the official file in `public/logos/` and set its path (e.g. `logo: "/logos/oneills-irish-pub.jpg"`). Without a file, an elegant gold text wordmark is shown instead — never hotlink logos from other websites or draw imitations.

## Dashboard features
Add / edit / duplicate / delete recipes, image upload (resized & compressed in the browser, stored privately and shown via signed URLs), search by name/ingredient/category, category filter, sort by name/date, favourites, detail view, print, branded PDF export, JSON/CSV backup and validated JSON import with duplicate handling, measurement converter, cost calculator (cost per serving, margin %, pour cost %), recipe scaling with “save as new”.

## Deploying

### Lovable
Click **Publish** in Lovable. Nothing else is required.

### GitHub Pages
1. Push the repo to GitHub. In **Settings → Pages**, set **Source = GitHub Actions**.
2. In **Settings → Secrets and variables → Actions** add secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, and a variable `VITE_BASE_PATH` (e.g. `/my-repo/`, or `/` for a user site / custom domain).
3. Push to `main`. `.github/workflows/deploy.yml` builds with Node 20 as a static SPA and copies `index.html` to `404.html`, so deep links like `/dashboard` and `/reset-password` load correctly.
4. Add the GitHub Pages `/reset-password` URL to the auth redirect URLs (see above).

Note: the GitHub Pages build is a client-only version of the site, so search engines see less pre-rendered content than on Lovable hosting.

## ZENVIK-AGENT (private software area)

ZENVIK-AGENT is the owner's separate career/personal app (formerly "CCD — A Better You Every Day & Automated Hospitality Job Engine"). It opens at `/zenvik-agent`, linked as **ZENVIK-AGENT** in the menu, behind the same passcode and sign-in as the recipe book.

- **Where the files are:** the latest exported frontend runs from `src/zenvik-agent/imported/`, lazy-loaded at `/zenvik-agent`. `zenvik-source/` preserves the supplied source (excluding secrets, local databases and generated output; see `.lovable/migrate-external-project/source-manifest.json`). Existing `data/`, `jobhunter-agent/`, `android/` and `tests/personal-ai/` remain. The original server is `zenvik-server.ts`.
- **Run both parts:** `bun run dev` starts the portfolio, ZENVIK frontend and the authenticated Cloud compatibility API. The Cloud handlers are in `src/zenvik-cloud/`, exposed at `/api/public/zenvik/*`; all non-preflight requests verify the Cloud session and use owner-scoped access. No separate Node server is needed for migrated endpoints. `bun run zenvik:server` remains available for legacy development, not the Cloud deployment.
- **Builds and tests:** `bun run build:zenvik` makes the standalone/Android build in `dist-zenvik/`. `bun run test:zenvik` runs the engine tests.
- **Connected and checked:** Cloud account auth, owner-scoped workspace documents, private PDF CV upload/download/delete, Gemini-compatible AI chat via Lovable AI, conversation CRUD, and basic saved-job/preferences state. Personal AI's first-message reply was displayed in the actual chat screen; finance saving was read back on a fresh browser session. Anonymous requests returned 401, non-admin requests returned 403, cross-owner writes returned 403 and cross-owner reads were empty. Remotive discovery and five-item batch reads succeeded with a temporary test account; built-in job examples are no longer loaded as live vacancies. This does not establish Cyprus/hospitality coverage or visa verification. Publishing was requested; the published API's anonymous denial was checked, not a complete signed-in production acceptance test.
- **Still pending:** Gmail authorization was declined; no Gmail read/send or automated applications are enabled. Interview/English-course server routes, full CareerPilot tool execution, durable queues/cron, employer-specific connectors, Google Sheets/Drive sync and most admin operations remain unmigrated and return explicit unavailable responses. Python crawling, Telegram daemon, persistent SQLite and Ollama need a rewrite or an authorized external worker; no external hosting has been deployed. The UI/source for these features is preserved, not proof of backend completion.
- **Existing data:** no Firebase/Firestore user or record export was supplied. Existing Cloud portfolio data and legacy device caches were not overwritten or assigned to another account. New device caches are account-scoped. Importing old users/records requires filtered exports, verified ownership mapping and count reconciliation. Export my data remains available; the migration is **not complete**.
- **Static/Android:** `STATIC_SPA=true` excludes hosted API routes; static browsers can use `VITE_ZENVIK_API_URL` pointing at the published Lovable origin. This is a public origin setting, not an API key. Android asset-origin CORS is allowed, but APK builds and OAuth deep links have not been tested. Configure `ZENVIK_ALLOWED_ORIGINS` server-side for a custom static host.
- **Verification:** `bunx vitest run src/zenvik-cloud/security.test.ts src/lib/measure.test.ts src/lib/drink.test.ts` checks credential stripping, path validation, Android origin allowlisting and recipe calculations. See `roadmap.md` and the migration ledger for remaining acceptance checks.

## ZENVIK Phase 1 — PostgreSQL, Storage and auth foundation

The original SQL and multi-user server remain unchanged under `zenvik-source/`. Phase 1 adds **18 relational `zenvik_*` domain tables**, alongside the existing `zen_*` document tables; no existing records or React UI were cut over, redesigned or deleted.

- Schema mapping: account + profile fields → `zenvik_users`; original Gmail connections → `zenvik_user_gmail_connections`; CV documents → `zenvik_user_cvs`; applications → `zenvik_job_applications`; system logs → `zenvik_audit_logs`. Job preferences, saved jobs, email/AI history, notifications and Gemini configuration retain the source's fields in snake_case. Guest/OAuth/admin/discovered-job/interview/memory/recipe tables provide the requested persistence foundation. Flexible interview, recipe and memory payloads also have `data` fields; this is not a complete handler migration.
- Auth stays with existing Lovable Cloud accounts. Password/reset/verification/session management stays in managed Auth rather than duplicating the source's password and session tables. Admin authority remains in protected `user_roles` and `has_role()` — there is deliberately no writable `role` field in `zenvik_users`. Profile email is derived from the signed-in identity, while status and verified-email flags are backend-written.
- Owner RLS also requires the existing private-area unlock. Gmail/Gemini ciphertext has no browser column grant; only safe connection/model/masked-key fields can be read by the owner. Guest/OAuth rows are backend-only, admin settings/audit logs use protected administrator checks, and discovered jobs are account-scoped.
- `user-cvs` is private, accepts PDFs up to 10 MB and permits upload/read/delete only under `{user_id}/`. CV metadata validates that its storage path has the same owner. The existing CV bucket and UI remain unchanged until a later explicit cutover.
- `TOKEN_ENCRYPTION_KEY` is generated and stored in Secrets. The Web Crypto AES-256-GCM helper matches the original ciphertext/IV/tag format and SHA-256 key derivation. It has **no fallback secret**. Existing ciphertext would require its original key before import; no old token data was imported.
- Guest timers are fixed at **180 seconds** by the database; fingerprint/timer fields cannot be extended by an update. The backend-only validity check rejects ended/expired sessions. OAuth states have a ten-minute expiry and an atomic, single-use consume RPC. Guest actions and Gmail authorization are not wired in this phase.
- Health endpoint: `/api/public/zenvik-health` (GET). It performs a live encryption round-trip and an atomic PostgreSQL write/read/delete probe in a separate backend-only table. It reports missing configuration and explicitly distinguishes foundation readiness from implemented Gmail, guest and BYOK workflows. Source model names are preserved, **not verified as available provider models**.
- **Deployment difference:** this TanStack project supports new Cloud HTTP endpoints as hosted server routes, not new Edge Functions. The health endpoint needs no Express process but goes live with the website deployment. It is excluded from static GitHub Pages builds; static clients use the Lovable-hosted endpoint. The original compatibility `/api/health` is unchanged.
- Unit tests: `bun run test -- --maxWorkers=2 src/zenvik-cloud/crypto.test.ts src/zenvik-cloud/health.test.ts`. Opt-in live rule tests: `ZENVIK_FOUNDATION_LIVE=1 bun run test -- --maxWorkers=2 src/zenvik-cloud/foundation.live.test.ts`, with a verified private-area test session supplied by the sandbox. These create and clean up only UUID-tagged fixtures.

Google Gmail authorization still needs `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, an approved `GOOGLE_REDIRECT_URI`, consent and the actual OAuth handlers in a later phase. Per-user Gemini configuration handlers, guest issuance/actions and full data migration remain separate work. Creating this foundation does **not** mean 100% of the backend is migrated.

## Agent integrations

- Remote MCP on Lovable hosting: `/mcp`, protected with account OAuth authorization at `/.lovable/oauth/consent`. Republish after changing tools. The normal passcode/login flow preserves the consent request; signup confirmation returns to consent. Ensure the consent URL is permitted in the account email redirect settings before testing signup.
- Read-only tools: `list_recipes`, `get_recipe`, `list_recipe_categories`. Existing owner-only RLS remains in force. No editing, sending, deleting, personal notes, contact messages, Gmail, finances or ZENVIK data are exposed. Device-only ZENVIK localStorage cannot be read by the remote server.
- Browser tools in the signed-in Recipe Book: `list_visible_recipes` and `open_visible_recipe`, respecting current filters and the existing UI.
- GitHub Pages remains a static SPA: `STATIC_SPA=true` disables MCP route generation. GitHub Pages cannot host the remote MCP endpoint; connect assistants to the Lovable-hosted app instead. The browser tools and existing app UI remain available in the static build.
- Cloud authentication was already present; OAuth authorization/client registration was enabled for agent integrations. No database schema or user data changes are needed.
