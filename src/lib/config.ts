// Central configuration. Secrets come ONLY from the environment and are validated at use time.
export function requireSecret(name: string, minLen = 32): string {
  const v = process.env[name];
  if (!v || v.length < minLen) {
    throw new Error(`${name} must be set to a random value of at least ${minLen} characters`);
  }
  return v;
}
export const config = {
  get dbPath() { return process.env.DB_PATH || "./data/nexus.db"; },
  get backupDir() { return process.env.BACKUP_DIR || "./backups"; },
  get currency() { return process.env.CURRENCY || "PKR"; },
  get dueDay() { return Math.min(28, Math.max(1, Number(process.env.INVOICE_DUE_DAY || 10))); },
  get sessionTtlSeconds() { return Number(process.env.SESSION_TTL_SECONDS || 8 * 3600); },
  get secureCookies() { return process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1"; },
  get allowedOrigins(): string[] { return (process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean); },
};
