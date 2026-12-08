import { site } from "@/content/site";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BookLock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthShell } from "./login";
import { checkPasscode, isUnlocked, markUnlocked } from "@/lib/passcode";
import { getReturnTo } from "@/lib/return-to";
import { supabase } from "@/integrations/supabase/client";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { publicAsset } from "@/lib/media";

export const Route = createFileRoute("/unlock")({
  validateSearch: (s: Record<string, unknown>): { next?: string } => typeof s["next"] === "string" ? { next: oauthReturnPath(s["next"]) } : {},
  head: () => ({
    meta: [
      { title: "Private Recipe Book — Fazle Rabbi" },
      { name: "description", content: "Enter the passcode to open Fazle Rabbi's private recipe book." },
      { property: "og:title", content: "Private Recipe Book — Fazle Rabbi" },
      { property: "og:description", content: "Passcode-protected cocktail recipe book." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: site.siteUrl + "/unlock" },
      { name: "twitter:url", content: site.siteUrl + "/unlock" },
      { name: "twitter:title", content: 'Private Recipe Book — Fazle Rabbi' },
      { name: "twitter:description", content: "Enter the passcode to open Fazle Rabbi's private recipe book." },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: site.siteUrl + "/unlock" }],
  }),
  component: UnlockPage,
});

function UnlockPage() {
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const continueTo = () => { if (next) window.location.assign(publicAsset(next.slice(1))); else navigate({ to: getReturnTo(), replace: true }); };
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("Private Recipe Book");
  useEffect(() => { setTitle(getReturnTo() === "/zenvik-agent" ? "Private Area" : "Private Recipe Book"); }, []);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    let active = true;
    void (async () => {
      // The backend verifies the passcode for an account, so sign-in comes first.
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (!data.user) { navigate({ to: "/login", search: next ? { next } : {}, replace: true }); return; }
      const unlocked = await isUnlocked();
      if (!active) return;
      if (unlocked) { if (next) window.location.replace(publicAsset(next.slice(1))); else navigate({ to: getReturnTo(), replace: true }); }
      else refs.current[0]?.focus();
    })();
    return () => { active = false; };
  }, [navigate, next]);

  async function submit(code: string) {
    setBusy(true); setErr("");
    const ok = await checkPasscode(code);
    setBusy(false);
    if (ok) { markUnlocked(); continueTo(); }
    else { setErr("Incorrect passcode. Please try again."); setDigits(["", "", "", ""]); refs.current[0]?.focus(); }
  }
  function setAt(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = digits.map((x, k) => (k === i ? d : x)); setDigits(next);
    if (d && i < 3) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) void submit(next.join(""));
  }

  return (
    <AuthShell title={title}>
      <BookLock className="mb-4 h-8 w-8 text-primary" aria-hidden />
      <form onSubmit={(e) => { e.preventDefault(); void submit(digits.join("")); }} className="space-y-6">
        <fieldset>
          <legend className="mb-4 text-sm text-muted-foreground">Enter the 4-digit passcode to continue.</legend>
          <div className="flex justify-center gap-3">
            {digits.map((d, i) => (
              <input key={i} ref={(el) => { refs.current[i] = el; }} value={d} inputMode="numeric" type="password" autoComplete="off" maxLength={1}
                aria-label={`Passcode digit ${i + 1}`} onChange={(e) => setAt(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus(); }}
                className="h-14 w-12 rounded-sm border border-primary/40 bg-background text-center font-display text-2xl text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40" />
            ))}
          </div>
        </fieldset>
        {err && <p role="alert" className="text-center text-sm text-destructive">{err}</p>}
        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={busy || digits.some((d) => !d)}>{busy && <Loader2 className="animate-spin" />}Unlock</Button>
      </form>
    </AuthShell>
  );
}
