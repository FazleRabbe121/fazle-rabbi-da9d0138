import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), isUnlocked: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser: mocks.getUser } } }));
vi.mock("@/lib/passcode", () => ({ isUnlocked: mocks.isUnlocked }));
import { Route as AccountGate } from "@/routes/_authenticated/route";
import { Route as AgentRoute } from "@/routes/zenvik-agent";

async function runGuard(guard: unknown, args: unknown) {
  if (typeof guard !== "function") throw new Error("Missing private route guard");
  return Reflect.apply(guard, undefined, [args]);
}

describe("Private portfolio page access", () => {
  beforeEach(() => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });
    mocks.isUnlocked.mockResolvedValue(false);
  });
  it("redirects anonymous /dashboard visitors to /login", async () => {
    await expect(runGuard(AccountGate.options.beforeLoad, { location: { pathname: "/dashboard" } }))
      .rejects.toMatchObject({ options: { to: "/login" } });
  });
  it("redirects anonymous /zenvik-agent visitors to /login even without a passcode", async () => {
    await expect(runGuard(AgentRoute.options.beforeLoad, {}))
      .rejects.toMatchObject({ options: { to: "/login" } });
  });
  it("keeps the passcode gate for signed-in ZENVIK accounts", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "test-account" } } });
    await expect(runGuard(AgentRoute.options.beforeLoad, {}))
      .rejects.toMatchObject({ options: { to: "/unlock" } });
  });
});
