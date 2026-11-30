# ZENVIK-AGENT — Complete REST API Documentation (`docs/API.md`)

All backend APIs are served by Express (`server.ts` + modular routers in `src/server/`) on port `3000` (or `$PORT` in Cloud Run).

---

## Authentication Headers

| Access Mode | Header | Format |
| :--- | :--- | :--- |
| **Registered User / Admin** | `Authorization` | `Bearer zvk.<payload>.<hmac>` |
| **Server-Enforced Guest Preview** | `Authorization` or `x-zenvik-guest-token` | `Bearer gst.<payload>.<hmac>` |
| **Optional Live Gmail Access Token** | `x-gmail-access-token` | Google OAuth access token (always verified against Google `userinfo`) |
| **Scheduled Cron / Agent Jobs** | `x-scheduler-secret` | Matches `AGENT_SCHEDULER_SECRET` |

---

## 1. System Health & Source Export

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/health` | Public | Live server diagnostics: AES-256-GCM encryption self-test, DB read/write check, OAuth readiness, Guest Mode config, and AI provider status. |
| `GET` | `/api/docs` | Public | OpenAPI 3.1.0 metadata summary for multi-user SaaS routes. |
| `GET` | `/ZENVIK-AGENT-COMPLETE-SOURCE.zip` | Public | Downloads the complete sanitized `ZENVIK-AGENT-COMPLETE-SOURCE.zip` archive. |
| `GET` | `/api/export/complete-source.zip` | Public | Alias for downloading `ZENVIK-AGENT-COMPLETE-SOURCE.zip`. |
| `GET` | `/api/export/project-zip` | Public | Project ZIP export route (supports `?variant=legacy`). |

---

## 2. Multi-User Authentication & Account Lifecycle (`src/server/multiUserSaaSServer.ts`)

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/multiuser/auth/register` | Public | Creates isolated user account (`email`, `password`, `displayName`), returns `sessionToken` (`zvk.*`). |
| `POST` | `/api/multiuser/auth/login` | Public | Authenticates email + password, returns `sessionToken` (`zvk.*`). |
| `POST` | `/api/multiuser/auth/google-signin` | Public | Verifies Google/Firebase ID token (`idToken`), creates/links user, issues unified `zvk.*` session. |
| `POST` | `/api/multiuser/auth/firebase-sync` | Public | Legacy Firebase ID token sync into unified `zvk.*` session. |
| `POST` | `/api/multiuser/auth/logout` | User | Revokes current session JTI server-side (`SESSION_REVOKED` on replay). |
| `POST` | `/api/multiuser/auth/forgot-password` | Public | Issues timed single-use SHA-256 hashed password reset token. |
| `POST` | `/api/multiuser/auth/reset-password` | Public | Validates reset token, updates password, invalidates all earlier sessions via `passwordChangedAt`. |
| `POST` | `/api/multiuser/auth/resend-verification` | User | Issues a 24-hour single-use email verification token. |
| `POST` | `/api/multiuser/auth/verify-email` | Public | Verifies email token and marks `emailVerified: true`. |
| `GET` | `/api/multiuser/me` | User | Returns authenticated user's isolated profile, Gmail status, CVs, applications, history, and preferences. Blocks Guests (`403`). |
| `PUT` | `/api/multiuser/me/settings` | User | Updates user's display name, default subject/cover letter, daily limit, and pacing delay. |
| `DELETE` | `/api/multiuser/me` | User | Permanently deletes user account and revokes stored Gmail tokens. |

---

## 3. Server-Enforced Controlled Guest Mode (`src/server/multiUserSaaSServer.ts`)

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `POST` | `/api/multiuser/guest/start` | Public | Starts (or resumes without resetting timer) a server-enforced Guest session (`120–240s`, default `180s`). Rejects post-expiry restarts during cooldown (`403`). |
| `GET` | `/api/multiuser/guest/status` | Guest | Returns authoritative server remaining time, email count, and AI count; returns `401 GUEST_SESSION_EXPIRED` when expired. |
| `POST` | `/api/multiuser/guest/end` | Guest | Immediately terminates the Guest session on the server. |

> **Global Enforcement**: Middleware in `server.ts` validates every `gst.*` token across all protected `/api/*` endpoints and returns `401 GUEST_SESSION_EXPIRED` upon expiry.

---

## 4. Individual Per-User Gmail OAuth 2.0 & Email Dispatch (`src/server/multiUserSaaSServer.ts`)

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/gmail/oauth/config` | Public | Returns OAuth readiness, redirect URI, and minimum scopes (`gmail.send`). |
| `POST` | `/api/gmail/oauth/start` | User | Validates redirect URI allowlist, generates HMAC state token, returns Google OAuth 2.0 consent URL (`prompt=consent select_account`, `access_type=offline`, optional `includeReadReplies: true`, optional Android `platform` + `appDeepLink`). |
| `GET` | `/api/gmail/oauth/callback` | Callback | Verifies HMAC state, exchanges authorization code server-side, verifies Gmail address via Google `userinfo`, encrypts access/refresh tokens with AES-256-GCM, and notifies Web popup (`postMessage`) or Android deep link (`com.ccd.abetteryou://oauth/callback`). |
| `POST` | `/api/gmail/oauth/connect-token` | User | Verifies a live Google OAuth token against Google `userinfo` (rejects email spoofing with `403 OAUTH_EMAIL_MISMATCH`) and stores it encrypted at rest. |
| `GET` | `/api/gmail/status` | User | Returns verified connection status, connected Gmail address, scopes, quota usage, and refresh/revocation state. |
| `POST` | `/api/gmail/disconnect` | User | Revokes token with Google and permanently deletes encrypted credentials. |
| `GET` | `/api/gmail/replies` | User | Fetches employer replies using user's own Gmail; requires explicit `gmail.readonly` scope (`403 GMAIL_READONLY_SCOPE_REQUIRED` otherwise). Blocked for Guests (`403`). |
| `POST` | `/api/gmail/preview` | User | Previews MIME email metadata and attachments before sending. |
| `POST` | `/api/gmail/send` | User / Active Guest | Dispatches job applications with CV PDF + optional Cover Letter PDF attachments, deduplication, Gmail message/thread IDs, and bounded retries (3 attempts on 429/5xx). Registered users strictly send from their own Gmail (zero owner fallback). Guests require `guestOwnerAccountConfirmed: true` and are capped at 3 emails/session. |
| `POST` | `/api/gmail/send-test` | User | Sends a self-verification test email from the user's connected Gmail. |
| `POST` | `/api/gmail/retry/:historyId` | User | Retries a failed email history record strictly owned by the authenticated user. |
| `GET` | `/api/gmail/history` | User | Lists authenticated user's isolated email send history. |

---

## 5. Gemini BYOK & AI Orchestration (`src/server/multiUserSaaSServer.ts`, `server.ts`)

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/multiuser/ai/settings` | User | Returns masked personal Gemini BYOK status, selected model, usage/error counts. Never returns plaintext key. |
| `PUT` | `/api/multiuser/ai/settings` | User | Encrypts and stores personal Gemini API key (AES-256-GCM), saves model (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`, `gemini-4-neon`, `gemini-4-carbon`), optionally verifies immediately (`verifyNow: true`). |
| `DELETE` | `/api/multiuser/ai/key` | User | Permanently deletes user's encrypted Gemini API key. |
| `POST` | `/api/multiuser/ai/test` | User | Tests saved or candidate personal Gemini API key with clear invalid-key (`400`) and quota (`429`) error reporting. |
| `POST` | `/api/ai/gemini/generate` | User / Active Guest | Generates Gemini content using user's encrypted BYOK key (for registered users) or server `GEMINI_API_KEY` (for active Guests). |
| `GET` | `/api/ai/providers/status` | Public | Returns configured status of Gemini, OpenAI, and Grok providers. |
| `GET` | `/api/multiuser/ai-history` | User | Lists authenticated user's AI usage history. |
| `POST` | `/api/ai/analyze-cv` | App | Analyzes uploaded CV with Gemini. |
| `POST` | `/api/ai/generate-cover-letter` | App | Generates tailored job cover letter with Gemini. |
| `POST` | `/api/ai/monthly-report` | App | Generates monthly habit, productivity, and finance reflection report. |

---

## 6. CV Vault, Jobs, Onboarding & Admin (`src/server/multiUserSaaSServer.ts`, `server.ts`)

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `GET` / `POST` | `/api/multiuser/cvs` | User | Lists or uploads isolated user CV PDFs. |
| `GET` / `DELETE` | `/api/multiuser/cvs/:cvId` | User | Reads or deletes a user-owned CV (`403`/`404` on cross-user access). |
| `GET` | `/api/multiuser/cvs/:cvId/download` | User | Downloads user-owned CV PDF binary. |
| `POST` | `/api/multiuser/cvs/sync-gallery` | User | Syncs CV templates into user's CV vault. |
| `GET` / `POST` | `/api/multiuser/jobs/search` | User / Guest | Multi-country & visa sponsorship job search. |
| `POST` | `/api/jobs/discover` | App | 3-AI (Gemini + OpenAI + Grok) + multi-board job discovery engine with deduplication. |
| `GET` / `PUT` | `/api/multiuser/job-preferences` | User | Reads or updates user's preferred countries, cities, categories, and sponsorship filters. |
| `GET` / `POST` / `DELETE` | `/api/multiuser/saved-jobs` | User | Manages user's saved job bookmarks. |
| `GET` / `POST` | `/api/multiuser/setup-wizard`, `/complete` | User | Tracks and completes the 8-step onboarding wizard. |
| `GET` | `/api/multiuser/connected-services` | User | Returns live status for Gmail, Gemini BYOK, CV vault, and notifications. |
| `GET` / `PUT` / `POST` / `DELETE` | `/api/multiuser/admin/*` | Admin | Owner/Admin overview, user management, AI provider config, live provider test, and audit logs (`403` for non-admin users). |

---

## 7. Domain Module APIs (`src/server/`)

- **Personal AI Assistant (`/api/personal-ai/*`)**: Chat, memory extraction, reminders, study plans (`src/server/personalAIServer.ts`).
- **CareerPilot Personal AI Engine (`/api/careerpilot/*`)**: Multi-agent job search, sponsorship verification, PDF document generation (`src/modules/personal-ai/`).
- **Interview Center (`/api/interview/*`)**: Role-based mock interviews, company dossiers, rubric scoring (`src/server/interviewCenterServer.ts`).
- **English Learning Course (`/api/english/*`)**: Zero-to-C2 curriculum, speaking/writing evaluations (`src/server/englishLearningServer.ts`).
- **Hospitality Recipe Book (`/api/recipes/*`)**: Cocktail/coffee catalog, costing math, AI beverage visuals (`src/server/recipeBookServer.ts`).
