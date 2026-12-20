import { scryptSync, randomBytes, timingSafeEqual, createCipheriv, createDecipheriv, createHash, createHmac } from "node:crypto";
import { requireSecret } from "./config";

const N = 16384, R = 8, P = 1, KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const dk = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${dk.toString("base64")}`;
}
export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, salt, hash] = parts;
  const expected = Buffer.from(hash, "base64");
  const dk = scryptSync(password, Buffer.from(salt, "base64"), expected.length, { N: +n, r: +r, p: +p });
  return dk.length === expected.length && timingSafeEqual(dk, expected);
}
// Dummy verify to keep login timing similar when the user does not exist.
const DUMMY = hashPassword("dummy-password-for-timing");
export function dummyVerify(password: string) { verifyPassword(password, DUMMY); }

export function passwordPolicyError(pw: string): string | null {
  if (pw.length < 12) return "Password must be at least 12 characters";
  if (pw.length > 200) return "Password too long";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/[0-9]/.test(pw)) return "Password needs lowercase, uppercase and a digit";
  return null;
}

export function newToken(): string { return randomBytes(32).toString("base64url"); }
export function sha256(s: string): string { return createHash("sha256").update(s).digest("hex"); }

// AES-256-GCM for secrets at rest (router credentials). Key derived from DATA_ENCRYPTION_KEY.
function key(): Buffer { return createHmac("sha256", "nexus-data-key-v1").update(requireSecret("DATA_ENCRYPTION_KEY")).digest(); }
export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${ct.toString("base64url")}`;
}
export function decryptSecret(blob: string): string {
  const [v, iv, tag, ct] = blob.split(".");
  if (v !== "v1") throw new Error("Unsupported secret format");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(ct, "base64url")), d.final()]).toString("utf8");
}
