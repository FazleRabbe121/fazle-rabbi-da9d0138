import { describe, expect, it } from "vitest";
import nodeCrypto from "node:crypto";
import { decryptTokenAtRest, encryptTokenAtRest, encryptionSelfTest } from "./crypto.server";

const secret = "test-secret-for-zenvik-encryption";

describe("ZENVIK token encryption", () => {
  it("round-trips a token and never stores it in clear text", async () => {
    const sealed = await encryptTokenAtRest("ya29.refresh-token", secret);
    expect(sealed.algorithm).toBe("aes-256-gcm");
    expect(JSON.stringify(sealed)).not.toContain("refresh-token");
    expect(await decryptTokenAtRest(sealed, secret)).toBe("ya29.refresh-token");
  });

  it("refuses a wrong key or a tampered value", async () => {
    const sealed = await encryptTokenAtRest("secret-value", secret);
    expect(await decryptTokenAtRest(sealed, "another-key")).toBeNull();
    const flipped = sealed.ciphertext.startsWith("A") ? "B" : "A";
    expect(await decryptTokenAtRest({ ...sealed, ciphertext: flipped + sealed.ciphertext.slice(1) }, secret)).toBeNull();
  });

  it("reads values encrypted by the original Node server format", async () => {
    const key = nodeCrypto.createHash("sha256").update(secret, "utf8").digest();
    const iv = nodeCrypto.randomBytes(12);
    const cipher = nodeCrypto.createCipheriv("aes-256-gcm", key, iv);
    const body = Buffer.concat([cipher.update("legacy-token", "utf8"), cipher.final()]);
    const payload = { ciphertext: body.toString("base64"), iv: iv.toString("base64"), authTag: cipher.getAuthTag().toString("base64"), keyVersion: 1, algorithm: "aes-256-gcm" as const };
    expect(await decryptTokenAtRest(payload, secret)).toBe("legacy-token");
  });

  it("self-test fails without a key and passes with one", async () => {
    expect(await encryptionSelfTest(null)).toBe(false);
    expect(await encryptionSelfTest(secret)).toBe(true);
  });
});
