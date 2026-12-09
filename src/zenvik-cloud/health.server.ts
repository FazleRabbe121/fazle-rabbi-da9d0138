// ZENVIK readiness report, the Lovable Cloud counterpart of `/api/health` in multiUserSaaSServer.ts.
// Public and anonymous: returns only booleans, configuration names and aggregate counts.
import { encryptionSelfTest } from "./crypto.server";

export const GMAIL_SEND_ONLY_SCOPE = "https://www.googleapis.com/auth/gmail.send";
export const SUPPORTED_GEMINI_BYOK_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-4-neon", "gemini-4-carbon"] as const;
export const MAX_GUEST_EMAILS_PER_SESSION = 3;

const has = (name: string) => Boolean(process.env[name]?.trim());

export function guestDurationSeconds(): number {
  // The database sets and enforces this exact duration, independently of browser input.
  return 180;
}

async function checkDatabase() {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // The RPC writes/reads/deletes a private probe atomically. Concurrent health checks
    // cannot overwrite each other's marker, and no application records are changed.
    const probe = await supabaseAdmin.rpc("zenvik_health_probe");
    const read = await supabaseAdmin.from("zenvik_admin_settings").select("*").eq("id", true).maybeSingle();
    const verified = !probe.error && probe.data === true && !read.error && read.data != null;
    const jobs = await supabaseAdmin.from("zenvik_discovered_jobs").select("id", { count: "exact", head: true });
    return { ok: verified && !jobs.error, settings: read.data, indexedJobs: jobs.count ?? 0 };
  } catch {
    return { ok: false as const, settings: null, indexedJobs: 0 };
  }
}

export async function buildHealthReport() {
  const [encryptionVerified, db] = await Promise.all([encryptionSelfTest(), checkDatabase()]);
  const hasClientId = has("GOOGLE_CLIENT_ID");
  const hasClientSecret = has("GOOGLE_CLIENT_SECRET");
  const settings = db.settings;
  const lovableAi = has("LOVABLE_API_KEY");
  return {
    status: encryptionVerified && db.ok ? "healthy" : "degraded",
    service: "zenvik-agent-multiuser-backend",
    runtime: "lovable-cloud",
    timestamp: new Date().toISOString(),
    database: {
      status: db.ok ? "connected" : "error",
      readWriteVerified: db.ok,
      engine: "postgresql",
      indexedJobsCount: db.indexedJobs,
    },
    oauth: {
      configured: hasClientId && hasClientSecret && has("GOOGLE_REDIRECT_URI"),
      ready: false,
      reason: "OAuth handlers and consent are not part of Phase 1",
      hasClientId,
      hasClientSecret,
      redirectUri: process.env["GOOGLE_REDIRECT_URI"]?.trim() || null,
      minimumScope: GMAIL_SEND_ONLY_SCOPE,
    },
    guestMode: {
      enabled: false,
      foundationReady: db.ok,
      reason: "Guest session issuance and guest actions are not wired in Phase 1",
      durationSeconds: guestDurationSeconds(),
      maxEmailsPerSession: MAX_GUEST_EMAILS_PER_SESSION,
      ownerGeminiConfigured: has("GEMINI_API_KEY"),
      ownerGmailConfigured: has("OWNER_GMAIL_REFRESH_TOKEN"),
    },
    aiProviders: {
      defaultProvider: settings?.default_provider ?? "Gemini",
      byokSupported: false,
      byokEncryptionReady: encryptionVerified,
      byokReason: "Per-user configuration handlers are not wired in Phase 1",
      supportedByokModels: SUPPORTED_GEMINI_BYOK_MODELS,
      lovableAi: { configured: lovableAi },
      gemini: { enabled: settings?.gemini_enabled ?? true, configured: has("GEMINI_API_KEY"), model: settings?.gemini_model ?? "gemini-4-hydrogen", modelVerified: false },
      openai: { enabled: settings?.openai_enabled ?? false, configured: has("OPENAI_API_KEY"), model: settings?.openai_model ?? "" },
      grok: { enabled: settings?.grok_enabled ?? false, configured: has("XAI_API_KEY"), model: settings?.grok_model ?? "" },
    },
    security: {
      tokenEncryption: "aes-256-gcm",
      encryptionKeyConfigured: has("TOKEN_ENCRYPTION_KEY"),
      encryptionVerified,
      gmailScope: GMAIL_SEND_ONLY_SCOPE,
      userIsolation: "row-level-security-auth-uid",
      rateLimitPerMinute: settings?.rate_limit_per_minute ?? null,
    },
  };
}
