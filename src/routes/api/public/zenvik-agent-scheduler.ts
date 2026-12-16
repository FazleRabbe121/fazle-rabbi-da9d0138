import { createFileRoute } from "@tanstack/react-router";

async function runScheduled({ request }: { request: Request }) {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const { authenticateCronRequest } = await import("@/integrations/supabase/cron-auth");
  const unauthorized = await authenticateCronRequest(request);
  if (unauthorized) return unauthorized;
  try {
    const { runScheduledFleetTick } = await import("@/zenvik-cloud/agent-fleet.server");
    const result = await runScheduledFleetTick();
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(
      "[ZENVIK scheduler] Scheduled fleet tick failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return Response.json(
      {
        ok: false,
        error: "Scheduled ZENVIK run failed. See server logs for the safe error record.",
      },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/public/zenvik-agent-scheduler")({
  server: { handlers: { POST: runScheduled } },
});
