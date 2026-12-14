import { site } from "@/content/site";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowLeft, Download, Loader2, ServerOff, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isUnlocked } from "@/lib/passcode";
import { setReturnTo } from "@/lib/return-to";
import { Button } from '@/components/ui/button';
import { zenvikCloudOrigin } from '@/lib/zenvik-endpoint';

// The owner's ZENVIK-AGENT software (src/zenvik-agent/) is loaded only when this page opens.
const ZenvikAgentApp = lazy(() => import("virtual:zenvik-agent"));

const BACKEND_EVENT = "zenvik-agent:backend";

const FEATURE_NAMES: [prefix: string, name: string][] = [
  ["/api/jobs", "Job search and applications"],
  ["/api/ai", "AI job tools"],
  ["/api/personal-ai", "AI assistant"],
  ["/api/agent", "AI agent"],
  ["/api/interview", "Interviews"],
  ["/api/recipe-book", "Recipe library sync"],
  ["/api/python-agent", "Gemini-supervised job research"],
  ["/api/finance", "Finance sync"],
  ["/api/validate-recipient", "Email checks"],
];
const featureName = (path: string) => FEATURE_NAMES.find(([p]) => path.startsWith(p))?.[1] ?? "This feature";

export const Route = createFileRoute("/zenvik-agent")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "ZENVIK-AGENT — Fazle Rabbi" },
      { name: "description", content: "Private ZENVIK-AGENT workspace." },
      { property: "og:title", content: "ZENVIK-AGENT — Fazle Rabbi" },
      { property: "og:description", content: "Private ZENVIK-AGENT workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: site.siteUrl + "/zenvik-agent" },
      { name: "twitter:url", content: site.siteUrl + "/zenvik-agent" },
      { name: "twitter:title", content: 'ZENVIK-AGENT — Fazle Rabbi' },
      { name: "twitter:description", content: 'Private ZENVIK-AGENT workspace.' },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: site.siteUrl + "/zenvik-agent" }],
  }),
  // Require an account, then the backend-verified passcode unlock for that account.
  beforeLoad: async () => {
    setReturnTo("/zenvik-agent");
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login" });
    if (!(await isUnlocked())) throw redirect({ to: "/unlock" });
  },
  component: ZenvikAgentPage,
});

function ZenvikAgentPage() {
  const [notice, setNotice] = useState<string | null>(null);
  const [cloudReady, setCloudReady] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      const response = await fetch(zenvikCloudOrigin() + '/api/public/zenvik/healthz', { headers: { Authorization: `Bearer ${data.session.access_token}` } });
      if (active) setCloudReady(response.ok);
    }).catch(() => { if (active) setCloudReady(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const on = (e: Event) => {
      const path = (e as CustomEvent<{ path?: string }>).detail?.path ?? "";
      setNotice(featureName(path));
    };
    window.addEventListener(BACKEND_EVENT, on);
    return () => window.removeEventListener(BACKEND_EVENT, on);
  }, []);

  return (
    <div className="flex h-dvh flex-col bg-background print:block print:h-auto">
      <header className="z-[70] flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-3 sm:px-5 print:hidden">
        <Link to="/" className="inline-flex items-center gap-2 font-display text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span>Back to portfolio</span>
        </Link>
        <h1 className="font-display text-sm font-semibold uppercase tracking-[0.35em] text-gold-gradient">ZENVIK-AGENT</h1>
        <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm"
          type="button"
          onClick={async () => { const m = await import("@/lib/zenvik-backup"); await m.downloadZenvikBackup(); }}
          className="inline-flex items-center gap-1.5 font-display text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground hover:text-primary"
          title="Download a copy of everything ZENVIK-AGENT has saved on this device"
        >
          <Download className="h-3.5 w-3.5" aria-hidden /> <span className="hidden sm:inline">Export my data</span>
        </Button>
        <span
          className={`hidden items-center gap-1.5 font-display text-[0.6rem] uppercase tracking-[0.2em] sm:inline-flex ${cloudReady ? "text-primary" : "text-muted-foreground"}`}
          title={cloudReady ? "Account and Cloud connection verified" : "Checking Cloud connection"}
        >
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${cloudReady ? "bg-primary" : "bg-muted-foreground"}`} />
          {cloudReady ? "Cloud connected" : "Cloud unavailable"}
        </span>
        </div>
      </header>

      {notice && (
        <div role="status" className="z-[70] flex shrink-0 items-start gap-3 border-b border-primary/30 bg-card px-4 py-2.5 text-sm text-foreground print:hidden">
          <ServerOff className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <p className="flex-1">
            <strong className="font-semibold text-primary">Service unavailable.</strong>{" "}
            {notice} is unavailable or still awaiting connection. Your saved records remain private.
          </p>
          <Button variant="ghost" size="icon" type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice" className="rounded-sm p-1 text-muted-foreground hover:text-primary">
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* translateZ makes this box the frame for the app's own fixed sidebar, bars and pop-ups. */}
      <div className="relative min-h-0 flex-1 [transform:translateZ(0)] print:static print:transform-none">
        <div className="absolute inset-0 overflow-y-auto print:static print:overflow-visible">
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden /> Opening ZENVIK-AGENT…
              </div>
            }
          >
            <ZenvikAgentApp />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
