import { beforeEach, describe, expect, it, vi } from "vitest";

const fixtures = vi.hoisted(() => ({ encrypted: true, probe: true, dbError: false }));
vi.mock("./crypto.server", () => ({ encryptionSelfTest: async () => fixtures.encrypted }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async () => ({ data: fixtures.probe, error: fixtures.dbError ? new Error("database error") : null }),
    from: (table: string) => ({
      select: () => table === "zenvik_discovered_jobs"
        ? Promise.resolve({ count: 0, error: null })
        : { eq: () => ({ maybeSingle: async () => ({ data: { default_provider: "Gemini", gemini_enabled: true }, error: null }) }) },
    }),
  },
}));

import { buildHealthReport, guestDurationSeconds } from "./health.server";

describe("Phase 1 health readiness", () => {
  beforeEach(() => {
    fixtures.encrypted = true;
    fixtures.probe = true;
    fixtures.dbError = false;
    vi.unstubAllEnvs();
  });

  it("requires both a live cipher round-trip and a database read/write probe", async () => {
    expect((await buildHealthReport()).status).toBe("healthy");
    fixtures.encrypted = false;
    expect((await buildHealthReport()).status).toBe("degraded");
    fixtures.encrypted = true;
    fixtures.probe = false;
    expect((await buildHealthReport()).status).toBe("degraded");
    fixtures.probe = true;
    fixtures.dbError = true;
    expect((await buildHealthReport()).database.readWriteVerified).toBe(false);
  });

  it("reports the exact server-enforced 180-second guest duration", () => {
    vi.stubEnv("GUEST_SESSION_DURATION_SECONDS", "240");
    expect(guestDurationSeconds()).toBe(180);
  });

  it("does not claim guest, BYOK or Gmail workflows are operational in Phase 1", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "test-client");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-secret");
    vi.stubEnv("GOOGLE_REDIRECT_URI", "https://test.invalid/callback");
    const report = await buildHealthReport();
    expect(report.oauth.configured).toBe(true);
    expect(report.oauth.ready).toBe(false);
    expect(report.guestMode.foundationReady).toBe(true);
    expect(report.guestMode.enabled).toBe(false);
    expect(report.aiProviders.byokEncryptionReady).toBe(true);
    expect(report.aiProviders.byokSupported).toBe(false);
    expect(JSON.stringify(report)).not.toContain("test-secret");
  });
});