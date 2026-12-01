import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Resolves `virtual:zenvik-agent` to the ZENVIK-AGENT mount component (lazy-loaded by /zenvik-agent). */
export function zenvikAgentPlugin(): Plugin {
  const id = "virtual:zenvik-agent";
  return {
    name: "zenvik-agent-entry",
    enforce: "pre",
    resolveId(source, importer) {
      if (importer?.includes("/zenvik-agent/")) {
        if (source === "firebase/auth") return path.join(here, "cloud-auth.ts");
        if (source === "firebase/firestore") return path.join(here, "cloud-documents.ts");
        if (source === "./firebase" || source === "../services/firebase" || source === "./services/firebase") return path.join(here, "cloud-firebase.ts");
        if (source.endsWith("/utils/backendRuntime") || source === "./utils/backendRuntime") return path.join(here, "cloud-runtime.ts");
      }
      return source === id ? path.join(here, "ZenvikAgentApp.tsx") : null;
    },
  };
}
