# Deployment Status — Honest Verification Matrix

**Status at package creation:** additive source package prepared; not merged into the live Lovable project. The Lovable workspace returned an out-of-credits error when the integration message was submitted, so no live files or production database were changed.

| Area | Package status | What is actually present / missing |
|---|---|---|
| Lovable TypeScript backend | Implemented in package | Pure domain rules, bounded source connectors, Gemini orchestration/review, compatibility dispatcher patch and scheduler route. Not merged/live yet. |
| Python removal | Implemented in package | A no-op bridge shim replaces the active bridge file when installed; old Python directory must be left unreferenced. The original project still contains historical Python files until the integration patch is applied. |
| Gemini Chief Orchestrator | Implemented in package | Direct server-side `GEMINI_API_KEY`, plan generation, batch review, JSON validation, content-hash cache and daily call budget. No live Gemini API call has been tested. |
| Deterministic collectors | Implemented in package | Arbeitnow, Greenhouse, Lever, Ashby, RSS/Atom, JSON feed and JSON-LD `JobPosting` parsing. No production source connector test against the live Lovable host has been run. |
| Initial source coverage | Partial | One Arbeitnow public European feed is enabled by the migration. It is an aggregator, country coverage is uneven and it cannot prove sponsorship. Additional approved sources must be configured. |
| 100 worker definitions | Partial | 100 database worker profiles/configurations are seeded. They are not 100 always-on processes or 100 AI agents. Bounded collection and validation execute within a scheduled/manual run. |
| Worker task execution | Partial | The core source collection/filter/review pipeline is implemented. Dedicated independent permit-pathway researcher, contact verifier and automatic employer lead scout crawlers are not implemented. |
| Job evidence gate | Implemented in package | Only reviewed/open/fresh-or-recent jobs last seen within 14 days are served; unknown/old dates and pending AI review are hidden. Sponsorship needs exact evidence quotes. |
| Employer / agency lead discovery | Not implemented | Separate leads table, API read shape and no-fabrication rule exist; automatic discovery/population of employer and agency leads is not implemented. |
| Sponsorship research | Partial | The engine may classify listing evidence from exact quotes. It does not yet query official sponsor registers or research country permit rules. |
| Contact/email verification | Not implemented | The system returns no guessed email and portal-only status. No DNS/MX verification or official HR-contact crawler is included. |
| Gmail OAuth / inbox sync / sending | Not implemented by this add-on | Existing Gmail UI is preserved, but this package does not implement Gmail OAuth token handling, inbox polling, mail queue execution or sending. Auto-send is deliberately disabled. |
| Application drafts | Partial | Draft-generation endpoint uses Gemini and user-provided CV metadata pointer only. It needs a reviewed job and a selected CV; no mail is sent. Full candidate CV fact extraction is not included. |
| Personal AI, Interview Center, English Course, recipe/other modules | Not included in this add-on | Existing unrelated endpoints/UI are not migrated by this package. They remain subject to the project's pre-existing backend status. |
| Database schema | Not applied | 14 additive tables, indexes, policies and RPC definitions are supplied as a schema specification. Lovable must apply through the managed Drizzle migration workflow. |
| Scheduler | Partial | Protected POST route is supplied. No recurring cron schedule has been registered. Scheduled work will not happen until an approved scheduler calls it with `LOVABLE_CRON_SECRET`. |
| Frontend | Patch only | Exact text/CV sync and endpoint-dispatch patches are included. No redesign or additional UI has been generated. |

## Tests performed on the package in this environment

- TypeScript syntax transpile check: **8/8 TypeScript files passed**.
- Isolated domain and source-parser tests: **14 test cases / 51 assertions passed** (URL validation, dedup key, date freshness, exact listing validation, sponsorship quote matching, role matching, reserved IP literals, robots.txt group/Allow/Disallow behavior, JSON parsing, RSS parsing, and JSON-LD country parsing).
- SQL static review: **14 new tables, 3 restricted RPC functions and 4 RLS policies detected; no `DROP TABLE`/`DROP SCHEMA`; internal table grants and user-scoped CV/job-action policies checked**. The SQL was not executed or parsed by PostgreSQL in this environment.
- ZIP archive integrity: to be reported by the final packaging check.

## Not performed / not claimed

- Full repository TypeScript typecheck or Lovable production build.
- Vitest executed inside the actual Lovable repository.
- SQL migration applied to the live database.
- Live Gemini API request or quota verification.
- Live source fetch from the Lovable Cloud runtime.
- DNS resolution/pinning-level SSRF test for custom source hostnames; custom source hostnames must remain admin-approved and need platform-level egress/SSRF review.
- Gmail OAuth, inbox, sending or delivery test.
- Recurring scheduler registration or trigger test.

The package is therefore **not yet production-deployed or 100% verified**. It is an implementation overlay with local syntax, isolated domain/parser tests and static SQL checks, awaiting Lovable integration and live validation.
