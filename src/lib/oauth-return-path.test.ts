import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "./oauth-return-path";

describe("OAuth return paths", () => {
  it("preserves the consent authorization ID and fragment", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc#review")).toBe("/.lovable/oauth/consent?authorization_id=abc#review");
  });
  it.each(["//outside.invalid/", "/\\outside.invalid/", "https://outside.invalid/", "/login\n", null])("rejects external and malformed paths: %s", (value) => {
    expect(oauthReturnPath(value)).toBe("/");
  });
  it("uses the canonical path", () => expect(oauthReturnPath("/a/../login?next=test")).toBe("/login?next=test"));
});