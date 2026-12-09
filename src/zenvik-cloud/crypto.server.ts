// AES-256-GCM token encryption for ZENVIK secrets at rest (Gmail tokens, per-user Gemini keys).
// Payload shape and key derivation (SHA-256 of TOKEN_ENCRYPTION_KEY) match the original
// `encryptTokenAtRest` in multiUserSaaSServer.ts, so previously encrypted values stay readable
// when the same key is used. Uses Web Crypto so it runs on the hosted worker runtime.

export interface EncryptedSecretPayload {
  ciphertext: string;
  iv: string;
  authTag: string;
  keyVersion: number;
  algorithm: "aes-256-gcm";
}

const TAG_BYTES = 16;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function tokenEncryptionSecret(): string | null {
  const secret = process.env["TOKEN_ENCRYPTION_KEY"]?.trim();
  return secret ? secret : null;
}

async function deriveKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

export async function encryptTokenAtRest(plaintext: string, secret = tokenEncryptionSecret()): Promise<EncryptedSecretPayload> {
  if (!plaintext) throw new Error("Cannot encrypt an empty token payload.");
  if (!secret) throw new Error("TOKEN_ENCRYPTION_KEY is not configured.");
  const key = await deriveKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext)));
  return {
    ciphertext: toBase64(sealed.subarray(0, sealed.length - TAG_BYTES)),
    iv: toBase64(iv),
    authTag: toBase64(sealed.subarray(sealed.length - TAG_BYTES)),
    keyVersion: 1,
    algorithm: "aes-256-gcm",
  };
}

export async function decryptTokenAtRest(payload: EncryptedSecretPayload | null | undefined, secret = tokenEncryptionSecret()): Promise<string | null> {
  if (!payload?.ciphertext || !payload.iv || !payload.authTag || !secret || payload.algorithm !== "aes-256-gcm" || payload.keyVersion !== 1) return null;
  try {
    const key = await deriveKey(secret);
    const body = fromBase64(payload.ciphertext);
    const tag = fromBase64(payload.authTag);
    const iv = fromBase64(payload.iv);
    if (iv.length !== 12 || tag.length !== TAG_BYTES) return null;
    const sealed = new Uint8Array(body.length + tag.length);
    sealed.set(body, 0);
    sealed.set(tag, body.length);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, sealed);
    return new TextDecoder().decode(plain);
  } catch {
    return null;
  }
}

/** Live round-trip check; false when the key is missing or the cipher fails. */
export async function encryptionSelfTest(secret = tokenEncryptionSecret()): Promise<boolean> {
  if (!secret) return false;
  try {
    const probe = "zenvik_health_probe";
    return (await decryptTokenAtRest(await encryptTokenAtRest(probe, secret), secret)) === probe;
  } catch {
    return false;
  }
}
