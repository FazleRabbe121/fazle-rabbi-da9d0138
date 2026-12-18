# Roadmap — ZENVIK-AGENT migration to Lovable Cloud
Decisions: crawler/Python simplified onto Cloud; ZENVIK recipes stay separate from the Recipe Book.

## Master ZIP Gemini JobHunter integration
- [x] Merge TypeScript fleet, authenticated dispatcher, CV metadata and existing panel patches
- [x] Inspect migration history and apply additive fleet migration with private-area RLS
- [x] Verify typecheck, 104 tests, authenticated status/batch, non-admin rejection, scheduler rejection, desktop/phone panel and real Arbeitnow fetch
- [x] Record lint outcome: full-project lint stopped after timeout; added modules retain imported explicit-any/style-rule findings (not compilation failures)
- [x] Restore owner administrator access and verify authenticated fleet/research endpoints
- [x] Add official Ruby Hotels and Soho House Greenhouse sources; fix bounded feeds, HTTPS links and city/country parsing; verify two real bartender vacancies saved pending review
- [ ] Live Gemini review — requires GEMINI_API_KEY; two verified source vacancies are pending and remain unlisted until review
- [ ] Recurring scheduler — not registered; no always-on workers or auto-send

## Rebuild remaining ZENVIK AI backend on Lovable Cloud (current request; owner priority: jobs first)
- [ ] Jobs: discovery sources, batch/advance, save/dismiss/expire, application records and history, status screens — verify in the running app
- [ ] ZENVIK Recipe Book: CRUD, categories, search, photo-to-recipe, assistant, presentation image (pure logic already copied to src/zenvik-cloud/recipe-book-logic.ts, not wired yet)
- [ ] Interview Center participant and admin routes
- [ ] English course routes
- [ ] Gmail sending — waits on the owner's Google authorization

## Requested Phase 1 — relational foundation
- [x] Read the exported PostgreSQL schema and multi-user server without changing React UI
- [x] Create relational ZENVIK tables, protected roles, encrypted-token column grants and owner-only RLS
- [x] Create private `user-cvs` storage and owner-folder policies
- [x] Add server-enforced guest expiry and single-use OAuth state primitives
- [x] Verify live health, database/security rules, CV storage isolation and build checks (82 unit tests; 3 opt-in live rule tests)
- [x] Save Phase 1 changes and report hosted-route deployment distinction (new Edge Functions are not supported in this stack)
- [ ] Deploy and verify the health endpoint on the published origin

## Navigation polish & Google Search Console setup (current requests)
- [x] Upgrade navigation bar to premium black + champagne-gold design and rename ZENVIK-AGENT to ZENVIK AI
- [x] Verify desktop and mobile navigation in preview
- [x] Check Google Search Console connection, verify published site, and submit sitemap

## Agent integrations (current request)
- [ ] Configure OAuth, consent/login return flow, read-only recipe MCP and browser tools; verify and save

## Complete source import and Cloud migration (current request)
- [x] Inspect and preserve complete ZIP source without replacing the portfolio
- [x] Add private Cloud workspace documents and private CV/document storage
- [x] Wire latest exported frontend to existing Cloud accounts, storage and supported hosted APIs
- [x] Verify signed-in conversation CRUD, private PDF storage, finance save/fresh-device read, account isolation, AI and logo entry point
- [x] Request publishing for the supported subset; published API rejects anonymous access (401); full migration remains incomplete
- [x] Verify Personal AI first-message reply through the actual screen and Remotive discovery/batch with a test account

## Existing migration

- [x] Restore portfolio build, mount ZENVIK-AGENT at /zenvik-agent behind passcode + sign-in
- [x] Phase 0: device "Export my data", file backups of data/*.json and jobhunter.db
- [x] Phase 1: private zen_* tables (empty), Gmail token + queue tables (backend only)
- [ ] Phase 2: existing users/records import with ownership mapping and count checks — blocked on Firebase/Firestore and device/SQLite record exports
- [ ] Phase 3: remaining Interview/English/CareerPilot/admin route groups — further implementation and acceptance checks required; unsupported requests are explicit failures
- [ ] Phase 4: durable queue + timer — blocked on enabled outreach authorization and defined source connectors; never auto-send before consent
- [ ] Phase 5: Gmail server-side authorization — Google integration approval was declined; read/send disabled
- [x] Phase 6: implement and verify basic Lovable AI chat; Grok/Ollama and advanced tool workflows remain unavailable
- [ ] Phase 7: full cutover/reconciliation and fallback window — blocked on exports and remaining integration acceptance
- [ ] Android APK/deep-link and standalone client acceptance — requires testable Android package and hosted API verification

## Public portfolio corrections
- [x] Correct page metadata, crawler files, structured data and image accessibility
- [x] Remove public CV download and private navigation links
- [x] Correct experience wording and verify private access/contact/navigation

## Selected security fixes
- [x] Replace forged administrator tokens and header PIN authorization
- [x] Require sign-in for the three selected paid AI handlers
- [x] Disable self-assigned administrators and protect official certificates
- [x] Use cryptographic interview PINs and server-computed exam scores
- [x] Verify selected fixes and update only their finding statuses
