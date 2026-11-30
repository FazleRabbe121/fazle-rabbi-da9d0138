# ZENVIK-AGENT — Complete Export, Setup, Database & Environment Guide

This document accompanies `ZENVIK-AGENT-COMPLETE-SOURCE.zip` and provides complete setup instructions for backend, frontend, database, Python automation, Android compilation, environment variables, and production deployment.

---

## 1. Local Development Setup

### Prerequisites
- **Node.js** `20.x`+ and **npm** (or **Bun** `1.x`)
- **Python** `3.11+` (optional — only needed for the standalone `jobhunter-agent/` CLI/Telegram daemon)
- **Java JDK 17** and **Android SDK 35** (optional — only needed to build the Android APK locally)

### Quick Start (Web + Express Backend)
```bash
npm install
cp .env.example .env
# Edit .env and fill in GEMINI_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, TOKEN_ENCRYPTION_KEY, SESSION_SIGNING_SECRET
npm run dev
```
- The Express + Vite full-stack server runs on `http://localhost:3000`.
- Verify health: `curl http://localhost:3000/api/health`

### Verification Commands
```bash
npm run lint    # Strict TypeScript check (tsc --noEmit)
npm test        # Runs all 50 automated tests (Personal AI, ZENVIK Audit, Multi-User Gmail, Backend Audit, Complete 46-Scenario Suite)
npm run build   # Builds production frontend bundle into dist/
```

### Standalone Python Agent Setup (`jobhunter-agent/`)
```bash
cd jobhunter-agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
cp profile.example.json profile.json
python3 -m unittest discover -s tests
python3 run.py
```

---

## 2. Database Setup Instructions

ZENVIK-AGENT supports three persistence layers depending on deployment target:

### A. Firebase Firestore (Primary Client Sync + Auth)
1. Create or open your Firebase project in [Firebase Console](https://console.firebase.google.com/).
2. Restore your real Firebase web configuration into `firebase-applet-config.json` (and Android `android/app/google-services.json` — both had their Firebase API keys replaced with safe placeholders in this export ZIP).
3. Deploy Firestore rules and indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
   - Rules file: `firestore.rules`
   - Indexes file: `firestore.indexes.json`
   - Schema blueprint: `firebase-blueprint.json`

### B. PostgreSQL / Supabase (Multi-User SaaS + Drizzle Schema)
1. Provision a PostgreSQL 15+ database (Cloud SQL, Supabase, or Neon) and set `DATABASE_URL` in `.env`.
2. Apply Drizzle migrations (`drizzle/schema.ts`, `drizzle/migrations/*.sql`):
   ```bash
   npx drizzle-kit migrate
   ```
3. Apply the multi-user SaaS & agent engine reference SQL migrations (includes Row-Level Security policies for `zenvik_users`, `zenvik_user_gemini_configs`, `zenvik_password_reset_tokens`, `zenvik_email_verification_tokens`, `zenvik_revoked_sessions`, and `zenvik_guest_sessions`):
   ```bash
   psql "$DATABASE_URL" -f migrations/001_agent_engine_reference.sql
   psql "$DATABASE_URL" -f migrations/002_multiuser_saas_postgres_schema.sql
   ```
4. Supabase local config is located in `supabase/config.toml`.

### C. Local JSON Persistence (Zero-Config Server Default)
- By default, `server.ts` and `src/server/*.ts` persist state to `data/*.json` (automatically created/updated on disk) so the app starts immediately with zero external database dependencies.

---

## 3. Complete Environment Variables Reference

### Root Application (`.env.example`)

| Variable | Required | Used In | Purpose |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | `server.ts` | Switches between Vite dev middleware (`development`) and static `dist/` serving (`production`). |
| `PORT` / `APP_PORT` | Yes | `server.ts` | HTTP listen port (`3000` locally, `8080` injected automatically by Cloud Run). |
| `APP_URL` | Prod | `server.ts`, `src/server/multiUserSaaSServer.ts` | Public origin URL used to construct default OAuth callback URLs and allowlists. |
| `SHARED_APP_URL` | Optional | `src/server/multiUserSaaSServer.ts` | Secondary/shared public origin added to trusted OAuth redirect allowlist. |
| `VITE_BACKEND_URL` | Optional | `src/services/multiUserService.ts` | Explicit backend URL when frontend runs inside Android WebView (`appassets.androidplatform.net`) or GitHub Pages. |
| `ALLOWED_CORS_ORIGINS` | Optional | `server.ts` | Comma-separated CORS allowlist for Android WebView and external SPA origins. |
| `GEMINI_API_KEY` | Yes (AI) | `server.ts`, `src/server/multiUserSaaSServer.ts`, `src/server/aiCooperativeEngine.ts`, `src/server/personalAIChatEngine.ts`, `src/server/interviewCenterServer.ts`, `src/server/englishLearningServer.ts`, `src/server/recipeBookServer.ts` | Server-side Google Gemini API key used for Guest Mode AI requests and fallback when a registered user has not saved a personal BYOK key. |
| `GEMINI_MODEL` | Optional | `src/server/multiUserSaaSServer.ts`, `src/server/aiCooperativeEngine.ts` | Default Gemini model (`gemini-4-hydrogen`). |
| `OPENAI_API_KEY` | Optional | `server.ts`, `src/server/aiCooperativeEngine.ts` | Secondary AI verification and chat provider (OpenAI). |
| `OPENAI_MODEL` | Optional | `src/server/aiCooperativeEngine.ts` | OpenAI model ID (`gpt-4o-mini`). |
| `GROK_API_KEY` / `XAI_API_KEY` | Optional | `server.ts`, `src/server/aiCooperativeEngine.ts` | Tertiary AI cross-verification provider (xAI Grok). |
| `GROK_MODEL` | Optional | `src/server/aiCooperativeEngine.ts` | Grok model ID (`grok-2-latest`). |
| `GOOGLE_CLIENT_ID` | Yes (Gmail OAuth) | `src/server/multiUserSaaSServer.ts` | Google OAuth 2.0 Web Client ID for per-user Gmail Authorization Code Flow. |
| `GOOGLE_CLIENT_SECRET` | Yes (Gmail OAuth) | `src/server/multiUserSaaSServer.ts` | Google OAuth 2.0 Client Secret for server-side token exchange and refresh. |
| `GOOGLE_REDIRECT_URI` | Prod | `src/server/multiUserSaaSServer.ts` | Exact OAuth callback URI (`https://<host>/api/gmail/oauth/callback`). |
| `VITE_GOOGLE_CLIENT_ID` | Optional | `src/services/gmailService.ts` | Optional browser-side Google OAuth client ID fallback when server OAuth is unconfigured. |
| `TOKEN_ENCRYPTION_KEY` | Yes (Prod) | `src/server/multiUserSaaSServer.ts` | 32-byte master secret deriving the AES-256-GCM encryption key for Gmail OAuth tokens & user Gemini BYOK keys. |
| `SESSION_SIGNING_SECRET` | Yes (Prod) | `src/server/multiUserSaaSServer.ts` | HMAC-SHA256 signing key for `zvk.*` user sessions and `gst.*` guest tokens. |
| `INTERVIEW_SESSION_SECRET` | Optional | `src/server/interviewCenterServer.ts` | Signing secret for isolated Interview Center candidate sessions. |
| `FINANCE_WEBHOOK_SECRET` | Optional | `server.ts` | Verification secret for finance webhook requests. |
| `GUEST_SESSION_DURATION_SECONDS` | Optional | `src/server/multiUserSaaSServer.ts` | Guest preview duration clamped to `120–240` seconds (default `180`). |
| `GUEST_COOLDOWN_SECONDS` | Optional | `src/server/multiUserSaaSServer.ts` | Cooldown per client fingerprint before another Guest preview can start (default `1800`). |
| `OWNER_GMAIL_ADDRESS` | Optional | `src/server/multiUserSaaSServer.ts` | Owner Gmail address used ONLY for explicitly confirmed Guest preview email relay. |
| `OWNER_GMAIL_REFRESH_TOKEN` | Optional | `src/server/multiUserSaaSServer.ts` | Server-side refresh token for Guest preview email relay (never used for registered users). |
| `OWNER_GMAIL_ACCESS_TOKEN` | Optional | `src/server/multiUserSaaSServer.ts` | Optional direct access token override for Guest relay testing. |
| `FIREBASE_PROJECT_ID` | Optional | `src/server/multiUserSaaSServer.ts` | Firebase project ID for ID token verification. |
| `DATABASE_URL` | Optional | `drizzle.config.ts` | PostgreSQL connection string for Drizzle migrations. |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | Optional | Supabase integration | Required only if connecting a Supabase project. |
| `PERSONAL_AI_ACTIVATION_STATE` | Optional | `src/modules/personal-ai/config/` | Controls CareerPilot agent engine lifecycle (`Development`, `Ready for Review`, `Active`, `Disabled`). |
| `AGENT_MODEL_PROVIDER`, `OLLAMA_*` | Optional | `src/modules/personal-ai/model/` | Self-hosted Ollama LLM settings for CareerPilot engine. |
| `AGENT_SCHEDULER_SECRET`, `AGENT_MAX_*`, `AGENT_ALLOW_APPROVED_EMAIL_SEND` | Optional | `src/modules/personal-ai/` | Scheduler auth secret and execution safety bounds. |
| `DOCUMENT_FONT_PATH`, `DOCUMENT_MAX_*` | Optional | `src/modules/personal-ai/documents/` | Custom TTF font path and PDF size/page limits. |

### Python Agent (`jobhunter-agent/.env.example`)
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` — used in `jobhunter-agent/jobhunter/telegram.py` & `config.py`
- `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_DAILY_CALLS` — used in `jobhunter-agent/jobhunter/gemini.py`
- `GOOGLE_PLACES_API_KEY` — optional employer discovery in `jobhunter-agent/jobhunter/sources.py`
- `GMAIL_ADDRESS`, `GMAIL_APP_PASSWORD`, `FROM_NAME` — SMTP dispatch in `jobhunter-agent/jobhunter/mailer.py` & `inbox.py`
- `MODE`, `DAILY_CAP`, `WARMUP_*`, `SEND_GAP_*`, `SEND_TZ`, `SEND_HOUR_*`, `FOLLOWUP_DAYS`, `MIN_SCORE`, `CRAWL_*`, `USE_PLAYWRIGHT` — pacing & crawler controls in `jobhunter-agent/jobhunter/config.py`

---

## 4. Production Deployment Instructions

### Option A: Google Cloud Run (Docker)
1. Build and push the container image using the included `Dockerfile`:
   ```bash
   gcloud builds submit --tag gcr.io/<PROJECT_ID>/zenvik-agent
   ```
2. Deploy to Cloud Run with secrets stored in Google Cloud Secret Manager:
   ```bash
   gcloud run deploy zenvik-agent \
     --image gcr.io/<PROJECT_ID>/zenvik-agent \
     --region europe-west2 \
     --allow-unauthenticated \
     --set-env-vars NODE_ENV=production,APP_URL=https://<SERVICE_URL>,GOOGLE_REDIRECT_URI=https://<SERVICE_URL>/api/gmail/oauth/callback \
     --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest,GOOGLE_CLIENT_ID=GOOGLE_CLIENT_ID:latest,GOOGLE_CLIENT_SECRET=GOOGLE_CLIENT_SECRET:latest,TOKEN_ENCRYPTION_KEY=TOKEN_ENCRYPTION_KEY:latest,SESSION_SIGNING_SECRET=SESSION_SIGNING_SECRET:latest
   ```
3. Register `https://<SERVICE_URL>/api/gmail/oauth/callback` under **Authorized redirect URIs** in Google Cloud Console -> APIs & Services -> Credentials.
4. Automated Cloud Run CI/CD workflow is configured in `.github/workflows/cloud-run-deploy.yml`.

### Option B: Android APK Build
1. Restore your real `android/app/google-services.json` from Firebase Console.
2. Build web assets and copy into Android assets:
   ```bash
   npm run build
   rm -rf android/app/src/main/assets/dist
   mkdir -p android/app/src/main/assets/dist
   cp -r dist/* android/app/src/main/assets/dist/
   ```
3. Compile APK (`JDK 17` + `Android SDK 35`):
   ```bash
   cd android && ./gradlew assembleDebug --no-daemon
   ```
4. Automated Android CI/CD workflow is configured in `.github/workflows/build-android-apk.yml`.

---

## 5. Missing External Credentials & Services Checklist

Before going live in production, provision and supply the following external credentials (none are hardcoded in this archive):
1. **Google Cloud OAuth 2.0 Web Client (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`)** + authorized redirect URI `/api/gmail/oauth/callback` + OAuth consent screen verification for `gmail.send` (and optional `gmail.readonly`).
2. **Server Encryption & Session Secrets (`TOKEN_ENCRYPTION_KEY`, `SESSION_SIGNING_SECRET`)** — generate 32+ random bytes each (`openssl rand -hex 32`) and store in Secret Manager.
3. **Firebase Web & Android Config** — replace placeholder API keys in `firebase-applet-config.json` and `android/app/google-services.json` with your project's keys from Firebase Console.
4. **AI Provider Keys** — `GEMINI_API_KEY` (required for Guest Mode & server fallback), plus optional `OPENAI_API_KEY` and `GROK_API_KEY`/`XAI_API_KEY` for 3-AI cross-verification.
5. **Optional Owner Guest Relay Credentials** (`OWNER_GMAIL_ADDRESS`, `OWNER_GMAIL_REFRESH_TOKEN`) if you want Guest Mode preview users to be able to send confirmed test applications.
6. **Optional PostgreSQL / Supabase Database** (`DATABASE_URL`) if upgrading from local JSON persistence to managed SQL.
7. **Optional Python `jobhunter-agent` Credentials** (`TELEGRAM_BOT_TOKEN`, `GMAIL_APP_PASSWORD`) if deploying the standalone Telegram daemon.
