# Roadmap — ZENVIK-AGENT migration to Lovable Cloud
Decisions: crawler/Python simplified onto Cloud; ZENVIK recipes stay separate from the Recipe Book.

## Agent integrations (current request)
- [ ] Configure OAuth, consent/login return flow, read-only recipe MCP and browser tools; verify and save

## Complete source import and Cloud migration (current request)
- [x] Inspect and preserve complete ZIP source without replacing the portfolio
- [x] Add private Cloud workspace documents and private CV/document storage
- [ ] Wire latest exported frontend to existing Cloud accounts, storage and hosted APIs
- [ ] Verify signed-in create/read/update/delete, account isolation, AI and entry point
- [ ] Publish supported features; report unsupported routes and required authorizations

## Existing migration

- [x] Restore portfolio build, mount ZENVIK-AGENT at /zenvik-agent behind passcode + sign-in
- [x] Phase 0: device "Export my data", file backups of data/*.json and jobhunter.db
- [x] Phase 1: private zen_* tables (empty), Gmail token + queue tables (backend only)
- [ ] Phase 2: re-runnable importers for the JSON files and jobhunter.db, with count checks
- [ ] Phase 3: backend functions per route group; point backend.ts at them
- [ ] Phase 4: queue + daily timer to replace the in-server scheduler
- [ ] Phase 5: Gmail server-side sign-in (needs Google OAuth client from owner)
- [ ] Phase 6: swap Gemini/OpenAI/Grok/Ollama for Lovable AI
- [ ] Phase 7: run old and new side by side, switch over, keep the old version as a fallback for 14 days
