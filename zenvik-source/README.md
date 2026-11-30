# ZENVIK-AGENT — AI Career & Employment Platform

**ZENVIK-AGENT** (`com.ccd.abetteryou`) is a full-stack AI Career, Employment, Visa Sponsorship Discovery, Automated Gmail Outreach, Interview Preparation, and Personal Growth Platform built for web, PWA, and native Android (`WebViewAssetLoader` hybrid container).

---

## Live Links & Downloads

- **GitHub Repository**: [https://github.com/FazleRabbe121/ZENVIK-AGENT](https://github.com/FazleRabbe121/ZENVIK-AGENT)
- **Latest Android Debug APK**: [Download ZENVIK-AGENT-debug.apk](https://github.com/FazleRabbe121/ZENVIK-AGENT/releases/latest/download/ZENVIK-AGENT-debug.apk)
- **Production / Shared Web App (Cloud Run)**: [https://ais-pre-3gibrfsvo4w6s27pi4qcyj-889586963829.europe-west2.run.app](https://ais-pre-3gibrfsvo4w6s27pi4qcyj-889586963829.europe-west2.run.app)
- **Development Web App**: [https://ais-dev-3gibrfsvo4w6s27pi4qcyj-889586963829.europe-west2.run.app](https://ais-dev-3gibrfsvo4w6s27pi4qcyj-889586963829.europe-west2.run.app)

---

## Key Platform Modules

1. **Multi-User Authentication & 8-Step Onboarding**: Email/Password Sign Up, Login, Logout (server-side JTI revocation), Forgot/Reset Password, Email Verification, Google Sign-In, strict per-user data isolation, and a server-enforced 3-minute Guest Preview Mode.
2. **Individual Per-User Gmail OAuth 2.0 & Safe Dispatch Queue**:
   - Full server-side Authorization Code Flow (`gmail.send`, optional `gmail.readonly`) with AES-256-GCM encrypted token storage, automatic token refresh, revocation handling, dual CV + Cover Letter PDF MIME attachments, deduplication, and bounded transient retries (zero owner Gmail fallback for registered users).
3. **Gemini API BYOK & 3-AI Orchestration**:
   - Encrypted per-user Gemini API key management (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`, `gemini-4-neon`, `gemini-4-carbon`) plus server-side OpenAI and Grok cross-verification.
4. **Global & Regional Job Markets**:
   - **Europe Job Market**, **Cyprus Job Market**, **Visa Sponsorship Jobs**, and **AI Flexible Job Search** with multi-source aggregation and deduplication.
5. **CV Library, Cover Letter Manager & Photo/Document Vault**:
   - Isolated per-user CV PDF library, AI cover letter generation, certificate generator, and document vault.
6. **Personal AI Assistant, CareerPilot Engine & Standalone Python `jobhunter-agent`**:
   - Persistent conversational assistant (`/api/personal-ai/*`), multi-agent CareerPilot engine (`src/modules/personal-ai/`), and standalone Python/Telegram job-hunting daemon (`jobhunter-agent/`).
7. **AI Interview Center, English Zero-to-C2 Course & Hospitality Recipe Book**:
   - Isolated interview prep workspace (`?portal=interview`), full CEFR English curriculum, recipe costing, finance, habit tracking, and Admin panel.
8. **Native Android Wrapper (`com.ccd.abetteryou`) & PWA**:
   - `WebViewAssetLoader` HTTPS origin (`appassets.androidplatform.net`) + Chrome Custom Tabs OAuth 2.0 & deep-link callback (`com.ccd.abetteryou://oauth/callback`).

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js**: v20+ and `npm`
- **Python**: v3.11+ (optional, for the standalone `jobhunter-agent` CLI/Telegram daemon)
- **Java JDK 17 & Android SDK 35**: Required only if compiling the Android APK locally.

### 1. Install & Run Full-Stack Server
```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, TOKEN_ENCRYPTION_KEY, SESSION_SIGNING_SECRET in .env
npm run dev
```
The Express + Vite full-stack server starts on `http://localhost:3000`.

### 2. Typecheck, Test & Build
```bash
npm run lint     # TypeScript strict verification (tsc --noEmit)
npm test         # Runs all 50 automated tests across 5 suites
npm run build    # Production Vite build -> dist/
```

---

## Documentation Index

- **[docs/COMPLETE_EXPORT_GUIDE.md](./docs/COMPLETE_EXPORT_GUIDE.md)** — Complete setup, database migrations, full environment variables reference, deployment & missing credentials checklist
- **[docs/API.md](./docs/API.md)** — Complete REST API reference for all Express & multi-user SaaS endpoints
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — System architecture, Firebase & PostgreSQL security model, Express API, and Android `WebViewAssetLoader` design
- **[docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md)** — Local development, testing, and Android build workflow
- **[docs/CLOUD-RUN-DEPLOYMENT-BN.md](./docs/CLOUD-RUN-DEPLOYMENT-BN.md)** — Google Cloud Run deployment guide (Bengali)
- **[docs/INSTALLATION-BN.md](./docs/INSTALLATION-BN.md)** — Android, iOS, Windows & macOS installation guide (Bengali)
- **[docs/RELEASES.md](./docs/RELEASES.md)** — Release workflow, GitHub Actions CI/CD, and Android APK signing/publishing
- **[README-BN.txt](./README-BN.txt)** — বাংলায় সম্পূর্ণ ইনস্টলেশন ও ব্যবহার নির্দেশিকা
- **[DIRECTORY_STRUCTURE.txt](./DIRECTORY_STRUCTURE.txt)** — Full file tree included in the exported source package

