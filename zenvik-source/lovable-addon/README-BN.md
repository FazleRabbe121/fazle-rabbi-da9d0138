# ZENVIK — Lovable Gemini Job Research Add-on

এই প্যাকেজটি তোমার বিদ্যমান Lovable project `844fa068-10bd-4677-a738-86f93b2715a1`-এর জন্য তৈরি করা একটি **additive backend overlay**। এটি নতুন website নয়, পূর্ণ project export নয় এবং live project-এ নিজে থেকে পরিবর্তনও করে না। এর উদ্দেশ্য হলো ZENVIK-এর Job Search / Sponsorship / JobHunter backend-কে Lovable Cloud-compatible TypeScript-এ আনা এবং Gemini-কে মূল AI supervisor হিসেবে ব্যবহার করা।

## মূল নকশা

- **Gemini Chief Orchestrator:** অনুমোদিত source catalogue ও user search scope দেখে bounded research plan বানায়, তারপর batch-এ vacancy evidence review করে। Default model `gemini-4-hydrogen`; model name server-side `ZENVIK_GEMINI_MODEL` secret দিয়ে বদলানো যায়।
- **Deterministic workers:** public ATS/feed/career-page data সংগ্রহ, HTML/JSON normalization, duplicate identity, date parsing, role/location filter এবং source health-এর কাজ করে। তারা নিজেরা sponsorship নিশ্চিত করে না, contact email বানায় না, চাকরি তৈরি করে না এবং application পাঠায় না।
- **Evidence gate:** Gemini review ছাড়া job `pending_ai_review` থাকে এবং public Job Search batch-এ দেখা যায় না। Sponsorship classification-এ listing description থেকে exact verbatim quote প্রয়োজন।
- **Cost control:** daily Gemini call cap, conservative network-fetch cap, content-hash cache, usage telemetry, per-source database lease এবং source crawl delay আছে। Default Gemini budget ৩০ calls/day; admin control দিয়ে বদলানো যায়। Cache hit নতুন Gemini API call করে না।
- **Lovable runtime:** active new backend code TypeScript। Python interpreter, `child_process`, `spawn('python3')`, Docker worker বা external Python host প্রয়োজন নেই। আগের Express import ভাঙা এড়াতে `pythonJobHunterBridge.ts` path-এ শুধু no-op compatibility shim দেওয়া হয়েছে; Cloud API ওই shim ব্যবহার করে না।
- **CV privacy:** CV Vault-ই single source of truth। Research engine-এর registration endpoint বিদ্যমান `workspace` document path থেকে CV metadata পড়ে এবং শুধু metadata reference সংরক্ষণ করে; PDF/base64 content পাঠায় বা কপি করে না।

## 100 worker প্রসঙ্গে গুরুত্বপূর্ণ সীমা

SQL migration-এ ৫টি region × ১০টি profession এবং ৫টি region × ১০টি helper-task মিলিয়ে ১০০টি worker profile/configuration তৈরি হয়। এগুলো **১০০টি আলাদা always-on process বা ১০০টি স্বতন্ত্র AI model নয়**। Lovable Cloud-এ একেকটি bounded run-এর মধ্যে নির্দিষ্ট source fetch ও deterministic checks চলে; Gemini plan/review পরিচালনা করে। Worker profile-গুলো region/profession/task অনুযায়ী configuration ও observability identity দেয়। আলাদা ১০০ process বানানো হয়নি এবং তা দাবি করা হচ্ছে না।

## Source support

Connector code-এ রয়েছে:

- Arbeitnow public job-board feed
- Greenhouse public board API
- Lever public postings API
- Ashby public job-board API
- RSS / Atom feed
- owner-approved JSON feed
- approved public career page-এর `JobPosting` JSON-LD

Migration-এ শুধু একটি starter source — Arbeitnow public feed — enabled থাকে। এটি public aggregator, official employer source নয়; দেশভেদে coverage অসম। Sponsorship প্রমাণের জন্য এটি একা যথেষ্ট নয়। অন্য ATS / employer source Admin approval-এর পরে যোগ করতে হবে। সব ওয়েবসাইটের scraping নিশ্চিত নয়। Login, CAPTCHA, paywall বা anti-bot restriction bypass করা হয় না।

Custom hostname-এর ক্ষেত্রে HTTPS, port, redirect, IP-literal ও response-size checks আছে; তবে Lovable edge runtime-এ DNS resolution/pinning যোগ করা হয়নি। তাই custom source শুধু বিশ্বস্ত admin-দের যোগ/অনুমোদন করতে হবে; high-security production rollout-এর আগে platform-level egress/SSRF review আবশ্যক। `robots.txt` disallow হলে crawler থেমে যায়।

## Files

- `src/zenvik-cloud/agent-fleet.domain.ts` — pure validation, dates, roles, dedup and evidence rules.
- `src/zenvik-cloud/agent-fleet-sources.server.ts` — bounded public source connectors and parsers.
- `src/zenvik-cloud/agent-fleet.server.ts` — Gemini planner/reviewer, source collection, DB access, budgets, compatibility endpoints.
- `src/routes/api/zenvik-agent-scheduler.ts` — protected scheduler POST route using the project's existing cron auth helper.
- `src/services/zenvikAgentFleetService.ts` — frontend API adapter for new endpoints.
- `src/zenvik-agent/server/pythonJobHunterBridge.ts` — disabled legacy compatibility shim; no Python runtime.
- `src/zenvik-cloud/agent-fleet.domain.test.ts` and `agent-fleet-sources.test.ts` — Vitest tests.
- `db/0014_zenvik_agent_fleet.sql` — additive PostgreSQL schema/RLS/functions specification. The existing project uses Drizzle-managed migrations; apply through Lovable's managed migration workflow, not by manually executing SQL against production.
- `patches/` — exact integration/relabel/CV metadata patches for the existing project.
- `INSTALL-PROMPT-BN.txt` — exact integration instructions for Lovable.
- `docs/DEPLOYMENT-STATUS-BN.md` — implemented / partial / not implemented matrix.

## Integration overview

The existing project uses TanStack Start server routes and `src/zenvik-cloud/api.server.ts`. The integration patch adds one early dispatcher branch to that existing authenticated handler. It does **not** create a new Supabase Edge Function and does not replace Firebase / Cloud login or the current UI.

The install prompt instructs Lovable to copy these files, integrate the dispatcher, create the schema with the managed Drizzle migration process, apply the exact safe frontend text/CV patches, then run build, type-check and tests. Existing UI design, fonts, public portfolio, routes and unrelated app modules are to remain unchanged.

## Secrets

- `GEMINI_API_KEY` — required for Gemini planning/review and AI drafts. Store in Lovable Cloud Secrets; never place it in frontend code.
- `ZENVIK_GEMINI_MODEL` — optional; default is `gemini-4-hydrogen`.
- `LOVABLE_CRON_SECRET` — required only for the protected scheduled endpoint. The project already contains the generated cron authentication helper.
- Existing Lovable Cloud / Supabase server credentials remain managed by the project. Do not copy service-role secrets into this add-on or browser code.

When `GEMINI_API_KEY` is absent, source collection may still store candidate evidence, but records remain pending review and are not displayed as verified vacancies. This is intentional fail-closed behavior.

## What this package does not claim

This add-on is the Job Research / JobHunter backend, not a complete migration of every ZENVIK module. Gmail OAuth, inbox sync, auto-send, automatic employer/agency lead discovery, government permit-law research, Interview Center, English Course and all remaining Personal AI / admin workflows are not fully implemented by this package. Gmail sending remains blocked until its own OAuth flow and explicit confirmation are connected. Scheduler route exists, but no recurring cron schedule is registered by this package.

Live database migration, live Gemini API request, real public source fetch from the Lovable deployment and a production build could not be verified in this workspace because Lovable reported the workspace was out of credits. See the deployment status report before calling this production-ready.
