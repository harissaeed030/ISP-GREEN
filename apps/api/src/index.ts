import "dotenv/config";
import express from "express";
import cors from "cors";
import { Pool } from "pg";

const app = express();
const port = Number(process.env.PORT || 4000);
const allowedOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";
const pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL }) : null;

app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", async (_req, res) => {
  let database: "connected" | "not_configured" | "unavailable" = "not_configured";
  if (pool) {
    try { await pool.query("SELECT 1"); database = "connected"; }
    catch { database = "unavailable"; }
  }
  res.status(database === "unavailable" ? 503 : 200).json({
    ok: database !== "unavailable",
    service: "isp-green-api",
    database,
    timestamp: new Date().toISOString()
  });
});

app.get("/api/v1", (_req, res) => {
  res.json({ name: "ISP-GREEN API", version: "0.1.0", status: "running" });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`ISP-GREEN API listening on port ${port}`);
});

process.on("SIGTERM", async () => {
  await pool?.end();
  process.exit(0);
});
