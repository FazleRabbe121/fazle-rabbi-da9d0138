import { createFileRoute } from "@tanstack/react-router";

const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };

// Public readiness check for ZENVIK AGENT on Lovable Cloud. Returns no account or private data.
export const Route = createFileRoute("/api/public/zenvik-health")({
  server: {
    handlers: {
      GET: async () => {
        const { buildHealthReport } = await import("@/zenvik-cloud/health.server");
        return Response.json(await buildHealthReport(), { headers });
      },
      OPTIONS: async () => new Response(null, { status: 204, headers: { ...headers, "Access-Control-Allow-Methods": "GET, OPTIONS" } }),
    },
  },
});
