// Opt-in database regression checks. Run only against the connected project with a
// verified private-area account: ZENVIK_FOUNDATION_LIVE=1 bun run test -- --maxWorkers=2 src/zenvik-cloud/foundation.live.test.ts
// All checks create their own UUID-tagged fixtures and delete only those fixtures.
import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { authenticate } from "./client.server";

// The sandbox's auth-session command stores the approved session here. Read it
// only inside the opt-in check, never print it or include it in test failures.
function findAccessToken(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  if (typeof record["access_token"] === "string") return record["access_token"];
  for (const child of Object.values(record)) {
    const found = findAccessToken(child);
    if (found) return found;
  }
  return undefined;
}

describe.skipIf(process.env["ZENVIK_FOUNDATION_LIVE"] !== "1")("ZENVIK Phase 1 live rules", () => {
  it("hides another account's CV rows for reads, edits and deletes", async () => {
    const token = process.env["LOVABLE_BROWSER_SUPABASE_ACCESS_TOKEN"] ?? findAccessToken(JSON.parse(await readFile(join(homedir(), ".cache/lovable-auth/session.json"), "utf8")));
    if (!token) throw new Error("A verified test session is required");
    const ctx = await authenticate(new Request("http://localhost:8080", { headers: { Authorization: `Bearer ${token}` } }));
    const foreignOwner = crypto.randomUUID();
    const id = crypto.randomUUID();
    const insert = await supabaseAdmin.from("zenvik_user_cvs").insert({ id, user_id: foreignOwner, title: "Isolated Phase 1 test fixture", file_name: "test.pdf" });
    expect(insert.error).toBeNull();
    try {
      const read = await ctx.client.from("zenvik_user_cvs").select("id").eq("user_id", foreignOwner).eq("id", id);
      expect(read.error).toBeNull();
      expect(read.data).toEqual([]);
      const update = await ctx.client.from("zenvik_user_cvs").update({ title: "Must not change" }).eq("user_id", foreignOwner).eq("id", id).select("id");
      expect(update.error).toBeNull();
      expect(update.data).toEqual([]);
      const remove = await ctx.client.from("zenvik_user_cvs").delete().eq("user_id", foreignOwner).eq("id", id).select("id");
      expect(remove.error).toBeNull();
      expect(remove.data).toEqual([]);
      const retained = await supabaseAdmin.from("zenvik_user_cvs").select("title").eq("user_id", foreignOwner).eq("id", id).single();
      expect(retained.data?.title).toBe("Isolated Phase 1 test fixture");
    } finally {
      const cleanup = await supabaseAdmin.from("zenvik_user_cvs").delete().eq("user_id", foreignOwner).eq("id", id);
      expect(cleanup.error).toBeNull();
    }
  });

  it("sets a 180-second guest timer and refuses extension or fingerprint changes", async () => {
    const id = crypto.randomUUID();
    const created = await supabaseAdmin.from("zenvik_guest_sessions").insert({ guest_id: id, client_fingerprint: "phase1-fixture", duration_seconds: 240, expires_at: "2099-01-01T00:00:00Z" }).select("*").single();
    expect(created.error).toBeNull();
    try {
      const row = created.data;
      if (!row) throw new Error("Guest fixture was not created");
      expect(row.duration_seconds).toBe(180);
      expect(Date.parse(row.expires_at) - Date.parse(row.created_at)).toBe(180_000);
      const extended = await supabaseAdmin.from("zenvik_guest_sessions").update({ expires_at: "2099-01-01T00:00:00Z", duration_seconds: 240, client_fingerprint: "forged" }).eq("guest_id", id).select("*").single();
      expect(extended.error).toBeNull();
      expect(extended.data?.expires_at).toBe(row.expires_at);
      expect(extended.data?.client_fingerprint).toBe("phase1-fixture");
      const valid = await supabaseAdmin.rpc("zenvik_guest_session_valid", { _guest_id: id, _client_fingerprint: "phase1-fixture" });
      expect(valid.error).toBeNull();
      expect(valid.data).toBe(true);
      const forged = await supabaseAdmin.rpc("zenvik_guest_session_valid", { _guest_id: id, _client_fingerprint: "forged" });
      expect(forged.data).toBe(false);
      await supabaseAdmin.from("zenvik_guest_sessions").update({ status: "ended" }).eq("guest_id", id);
      const ended = await supabaseAdmin.rpc("zenvik_guest_session_valid", { _guest_id: id, _client_fingerprint: "phase1-fixture" });
      expect(ended.data).toBe(false);
    } finally {
      const cleanup = await supabaseAdmin.from("zenvik_guest_sessions").delete().eq("guest_id", id);
      expect(cleanup.error).toBeNull();
    }
  });

  it("sets a ten-minute OAuth expiry and atomically consumes a state only once", async () => {
    const id = crypto.randomUUID();
    const created = await supabaseAdmin.from("zenvik_oauth_states").insert({ state_hash: id, user_id: crypto.randomUUID(), redirect_uri: "https://test.invalid/callback", expires_at: "2099-01-01T00:00:00Z" }).select("*").single();
    expect(created.error).toBeNull();
    try {
      const row = created.data;
      if (!row) throw new Error("OAuth fixture was not created");
      expect(Date.parse(row.expires_at) - Date.parse(row.created_at)).toBe(600_000);
      const results = await Promise.all([
        supabaseAdmin.rpc("zenvik_consume_oauth_state", { _state_hash: id }),
        supabaseAdmin.rpc("zenvik_consume_oauth_state", { _state_hash: id }),
      ]);
      for (const result of results) expect(result.error).toBeNull();
      expect(results.reduce((n, r) => n + (r.data?.length ?? 0), 0)).toBe(1);
      const reset = await supabaseAdmin.from("zenvik_oauth_states").update({ used_at: null, expires_at: "2099-01-01T00:00:00Z" }).eq("state_hash", id).select("*").single();
      expect(reset.error).toBeNull();
      expect(reset.data?.used_at).not.toBeNull();
      expect(reset.data?.expires_at).toBe(row.expires_at);
      const replay = await supabaseAdmin.rpc("zenvik_consume_oauth_state", { _state_hash: id });
      expect(replay.data).toEqual([]);
    } finally {
      const cleanup = await supabaseAdmin.from("zenvik_oauth_states").delete().eq("state_hash", id);
      expect(cleanup.error).toBeNull();
    }
  });
});