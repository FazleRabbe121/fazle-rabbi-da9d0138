import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { checkPasscode, isUnlocked, markUnlocked } from "./passcode";

describe("private area passcode", () => {
  beforeEach(() => {
    rpc.mockReset();
    sessionStorage.clear();
  });
  it("sends the passcode to the backend and accepts only its yes", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await checkPasscode("1710")).toBe(true);
    expect(rpc).toHaveBeenCalledWith("unlock_private_area", { _code: "1710" });
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await checkPasscode("1234")).toBe(false);
  });
  it("rejects anything that is not 4 digits without asking the backend", async () => {
    expect(await checkPasscode("12345")).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("a browser marker alone never unlocks: the backend must confirm the account", async () => {
    markUnlocked();
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await isUnlocked()).toBe(false);
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await isUnlocked()).toBe(true);
  });
  it("asks for the passcode again in a new session even when the account is unlocked", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await isUnlocked()).toBe(false);
  });
});
