<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- All public-site copy lives in `src/content/site.ts`; components read from it — keeps owner edits in one file.
- Keep the portfolio deployable as a static SPA; ZENVIK's authenticated HTTP compatibility API lives under `/api/public/zenvik/*` on Lovable hosting and is excluded from STATIC_SPA builds so Android and GitHub Pages can call the same Cloud service.
- Recipes and `recipe-images` (folder = user id) are per-user via RLS; contact reads stay admin-only via `user_roles` + `has_role()` — never gate data in the UI alone.
- The private-area passcode is verified in the database (`unlock_private_area`), which records the account in `private_area_members`; recipe, recipe-image and `zen_*` RLS plus the ZENVIK Cloud API require that record — the browser holds no passcode, hash or trusted unlock flag (sessionStorage only decides when to ask again).
- Self-hosted ZENVIK server routes that spend AI quota, send mail or reach other hosts take `requireCloudLogin`; request-supplied context is passed to models as user-turn data, never inside the system instruction.
- Drink pictures are pure code: rules in `src/lib/drink.ts` (tested), drawing in `src/components/recipes/DrinkPicture.tsx`.
- Public asset URLs go through `publicAsset()` in `src/lib/media.ts` so `VITE_BASE_PATH` sub-paths work.
- Unit conversion, scaling and cost math live in `src/lib/measure.ts` with tests in `measure.test.ts`.
- Public venue, training and timeline logos use the shared BrandLogo frame and content-defined optical adjustments so original artwork stays contained and consistently presented.
- ZENVIK-AGENT lives in `src/zenvik-agent/` with its own loose tsconfig; the portfolio reaches it only via `virtual:zenvik-agent` (lazy) so strict checks and the first load stay clean.
- ZENVIK-AGENT CSS is injected only while `/zenvik-agent` is mounted, and `/api/*` calls go through `src/zenvik-agent/backend.ts` — never import its server code into the browser.
- The Express server file must not be named `server.ts` at the root (Nitro treats it as the site's server entry); it is `zenvik-server.ts`.
- ZENVIK Cloud tables use the `zen_*` shape (user_id, source, source_id, jsonb data) with owner-only RLS, so imports can be re-run without duplicates; Gmail tokens and the queue are service-role only.
- The static SPA rule excludes SDK-generated MCP transport routes: enable the MCP plugin only outside STATIC_SPA builds; remote integrations run on Lovable, never GitHub Pages.
- MCP uses verified OAuth client tokens and a shared caller-scoped publishable client with existing RLS; expose read-only Recipe Book fields, never admin clients or ZENVIK device data.
- Canonical OAuth return paths preserve consent IDs through the passcode, login and signup flow; browser recipe tools mount only inside the signed-in dashboard and use shared visible-record actions with fail-open telemetry.
- Preserve uploaded ZENVIK source under `zenvik-source/`; run its isolated frontend under `src/zenvik-agent/imported/` through Cloud auth/document adapters to retain UI contracts without shipping Express, Python or provider credentials.
- Scope ZENVIK device storage to the verified Cloud account; leave legacy unscoped data untouched for explicit owner-verified import, preventing shared-device data leaks.

- Each content route owns its self-referencing canonical and social URL tags; root metadata never defines a canonical — avoids duplicate or misattributed page URLs.
- Contact enquiry submission maps the visible event-booking label to the existing stored enum spelling — preserves saved messages and schema compatibility.
- ZENVIK administrator authority comes only from issuer-verified Cloud tokens and protected user_roles; legacy header PINs and email claims never grant privileges.
- Official certificate writes require an assigned admin at the API and database boundary; local records and unsigned QR payloads never establish issuance.
- English exam results are graded server-side from selected answers against the shared canonical question bank; client aggregate scores are ignored.
- ZENVIK Phase 1 relational tables use the `zenvik_*` prefix alongside legacy `zen_*` documents; do not cut over or copy existing data until ownership mapping is verified.
- ZENVIK roles stay in protected `user_roles`; encrypted Gmail/Gemini columns, guest sessions and OAuth states are backend-only, while safe connection fields are column-granted to their owner.
- New Cloud HTTP endpoints use TanStack server routes, never new Edge Functions; `/api/public/zenvik-health` uses Web Crypto and an atomic backend-only database probe to avoid touching user data.
- ZENVIK guest expiry and OAuth state consumption are database-enforced; readiness reports must distinguish prepared storage/encryption from implemented workflows.

- ZENVIK fleet routes merge through the authenticated compatibility dispatcher; privileged collection/configuration requires protected admin roles, while bounded reviewed-job reads preserve the private-area gate.
- Fleet research uses the owner-requested server-side Gemini SDK/key and configurable model; deterministic source evidence and exact sponsorship quotes gate results, never model memory or employer leads.
- Fleet scheduler lives under /api/public/zenvik-agent-scheduler with managed cron authentication; installed endpoints never imply a registered recurring schedule.
