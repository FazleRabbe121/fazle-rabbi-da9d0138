import { site } from "@/content/site";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell } from "./login";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({ authorization_id: typeof s["authorization_id"] === "string" ? s["authorization_id"] : "" }),
  head: () => ({ meta: [
    { title: "Connect an Assistant — Fazle Rabbi" },
    { name: "description", content: "Review and approve an assistant's read-only access to your private Recipe Book." },
    { property: "og:title", content: "Connect an Assistant — Fazle Rabbi" },
    { property: "og:description", content: "Secure account authorization for Fazle Rabbi's Recipe Book." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { property: "og:url", content: site.siteUrl + "/.lovable/oauth/consent" },
      { name: "twitter:url", content: site.siteUrl + "/.lovable/oauth/consent" },
      { name: "twitter:title", content: 'Connect an Assistant — Fazle Rabbi' },
      { name: "twitter:description", content: "Review and approve an assistant's read-only access to your private Recipe Book." },
      { name: "robots", content: "noindex, nofollow" },
  ], links: [{ rel: "canonical", href: site.siteUrl + "/.lovable/oauth/consent" }] }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("This connection request is missing its authorization ID. Restart the connection in your assistant.");
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error("Could not check your account. Please try again.");
    if (!data.session) throw redirect({ to: "/login", search: { next: location.pathname + location.searchStr + location.hash } });
    return { accountEmail: data.session.user.email ?? "Your account" };
  },
  loader: async ({ location }) => {
    const id = new URLSearchParams(location.searchStr).get("authorization_id");
    if (!id) throw new Error("Missing connection request. Restart the connection in your assistant.");
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(id);
    if (error || !data) throw new Error("This request may have expired or been cancelled. Restart the connection in your assistant.");
    if ("redirect_url" in data) throw redirect({ href: data.redirect_url });
    return data;
  },
  pendingComponent: () => <AuthShell title="Connect your assistant"><p role="status" className="text-muted-foreground">Loading connection request…</p></AuthShell>,
  errorComponent: ({ error }) => <AuthShell title="Connection unavailable"><p role="alert" className="text-sm text-destructive">{error instanceof Error ? error.message : "Connection request could not be loaded."}</p><Button asChild variant="goldOutline" className="mt-6"><a href="/">Back to portfolio</a></Button></AuthShell>,
  component: Consent,
});

function Consent() {
  const details = Route.useLoaderData();
  const { accountEmail } = Route.useRouteContext();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const clientName = details.client.name || "Your assistant";
  const scopes = details.scope.split(/\s+/).filter(Boolean);

  async function decide(approve: boolean) {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = approve
        ? await supabase.auth.oauth.approveAuthorization(authorization_id)
        : await supabase.auth.oauth.denyAuthorization(authorization_id);
      if (result.error) throw new Error(approve ? "Could not approve the connection. Please try again." : "Could not cancel the connection. Please try again.");
      const target = result.data?.redirect_url;
      if (!target) throw new Error("The assistant did not provide a return address. Restart the connection.");
      window.location.assign(target);
    } catch (e) { setError(e instanceof Error ? e.message : "Connection failed. Please try again."); setBusy(false); }
  }

  return <AuthShell title={`Connect ${clientName} to Fazle Rabbi`}>
    <p className="break-words text-sm text-muted-foreground">Signed in as {accountEmail}</p>
    <p className="mt-4 text-sm">This lets {clientName} read your Recipe Book as you.</p>
    <p className="mt-3 break-all text-xs text-muted-foreground">Return address: {details.redirect_uri}</p>
    <ul className="my-5 space-y-2 text-sm">
      {scopes.map((scope) => <li key={scope}>{scope === "email" ? "Share your email address" : scope === "profile" ? "Share your basic profile" : scope === "openid" ? "Confirm your account identity" : `Additional permission requested: ${scope}`}</li>)}
      <li>Read your recipe list, ingredients, methods and serving details.</li>
    </ul>
    <p className="text-xs text-muted-foreground">No editing, deleting, Gmail, finances or personal notes. Your account permissions still apply.</p>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <div className="mt-6 flex flex-wrap gap-3"><Button variant="gold" disabled={busy} onClick={() => void decide(true)}>Approve connection</Button><Button variant="goldOutline" disabled={busy} onClick={() => void decide(false)}>Cancel connection</Button></div>
  </AuthShell>;
}