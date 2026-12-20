import { mkdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { config } from "./config";
const sqlite = process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");

export function createBackup(db: DatabaseSync, dir = config.backupDir) {
  mkdirSync(dir, { recursive: true });
  const name = `nexus-${new Date().toISOString().replace(/[:.]/g, "-")}.db`;
  const file = resolve(join(dir, name));
  db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  verifyBackup(file);
  return { name, bytes: statSync(file).size };
}
// A backup counts only if it opens, passes integrity_check and has the expected tables.
export function verifyBackup(file: string) {
  const b = new sqlite.DatabaseSync(file, { readOnly: true });
  try {
    const ic = (b.prepare("PRAGMA integrity_check").get() as { integrity_check: string }).integrity_check;
    if (ic !== "ok") throw new Error("Backup failed integrity check: " + ic);
    b.prepare("SELECT COUNT(*) FROM customers").get();
  } finally { b.close(); }
}
