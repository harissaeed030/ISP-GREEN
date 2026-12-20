// Usage: OWNER_EMAIL=... OWNER_PASSWORD=... DATA_ENCRYPTION_KEY=... npm run create-owner
import { getDb } from "../src/lib/db";
import { hashPassword, passwordPolicyError } from "../src/lib/crypto";
import { audit } from "../src/lib/audit";
const email = process.env.OWNER_EMAIL, pw = process.env.OWNER_PASSWORD;
if (!email || !pw) { console.error("Set OWNER_EMAIL and OWNER_PASSWORD"); process.exit(1); }
const err = passwordPolicyError(pw); if (err) { console.error(err); process.exit(1); }
const db = getDb();
if (db.prepare("SELECT 1 FROM users WHERE role='owner'").get()) { console.error("An owner already exists. Refusing to create another."); process.exit(1); }
const r = db.prepare("INSERT INTO users(email,password_hash,role) VALUES (?,?,'owner')").run(email, hashPassword(pw));
audit(Number(r.lastInsertRowid), "owner.create", "user", Number(r.lastInsertRowid));
console.log("Owner account created for", email);
