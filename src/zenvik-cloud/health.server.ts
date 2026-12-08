// ZENVIK readiness report, the Lovable Cloud counterpart of `/api/health` in multiUserSaaSServer.ts.
// Public and anonymous: returns only booleans, configuration names and aggregate counts.
import { encryptionSelfTest } from "./crypto.server";

export const GMAIL_SEND_ONLY_SCOPE = "https://www.googleapis.com/auth/gmail.send";
export const SUPPORTED_GEMINI_BYOK_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-4-neon", "gemini-4-carbon"] as const;
export const MAX_GUEST_EMAILS_PER_SESSION = 3;

const has = (name: string) => Boolean(process.env[name]?.trim());

export function guestDurationSeconds(): number {
  const raw = Number(process.env["GUEST_SESSION_DURATION_SECONDS"] ?? 180);
  return Number.isFinite(raw) && raw > 0 ? Math.max(120, Math.min(240, Math.floor(raw))) : 180;
}

async function checkDatabase() {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const stamp = new Date().toISOString();
    const write = await supabaseAdmin.from("zenvik_admin_settings").update({ last_health_check_at: stamp }).eq("id", true).select("*").maybeSingle();
    if (write.error || !write.data) return { ok: false as const, settings: null, indexedJobs: 0 };
    const read = await supabaseAdmin.from("zenvik_admin_settings").select("last_health_check_at").eq("id", true).maybeSingle();
    const verified = !read.error && read.data?.last_health_check_at != null && new Date(read.data.last_health_check_at).getTime() === new Date(stamp).getTime();
    const jobs = await supabaseAdmin.from("zenvik_discovered_jobs").select("id", { count: "exact", head: true });
    return { ok: verified, settings: write.data, indexedJobs: jobs.count ?? 0 };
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
      configured: hasClientId && hasClientSecret,
      hasClientId,
      hasClientSecret,
      redirectUri: process.env["GOOGLE_REDIRECT_URI"]?.trim() || null,
      minimumScope: GMAIL_SEND_ONLY_SCOPE,
    },
    guestMode: {
      enabled: true,
      durationSeconds: guestDurationSeconds(),
      maxEmailsPerSession: MAX_GUEST_EMAILS_PER_SESSION,
      ownerGeminiConfigured: has("GEMINI_API_KEY") || lovableAi,
      ownerGmailConfigured: has("OWNER_GMAIL_REFRESH_TOKEN"),
    },
    aiProviders: {
      defaultProvider: settings?.default_provider ?? "Gemini",
      byokSupported: true,
      supportedByokModels: SUPPORTED_GEMINI_BYOK_MODELS,
      lovableAi: { configured: lovableAi },
      gemini: { enabled: settings?.gemini_enabled ?? true, configured: has("GEMINI_API_KEY") || lovableAi, model: settings?.gemini_model ?? "gemini-4-hydrogen" },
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
