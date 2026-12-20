import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, getSessionByToken, type Session } from "./auth";
export function pageSession(role: "owner" | "customer"): Session {
  const s = getSessionByToken(cookies().get(COOKIE)?.value);
  if (!s) redirect("/login");
  if (s.role !== role) redirect(s.role === "owner" ? "/admin" : "/portal");
  return s;
}
export const money = (minor: number, cur = process.env.CURRENCY || "PKR") => `${cur} ${(minor / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
