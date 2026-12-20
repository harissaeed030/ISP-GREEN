import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, getSessionByToken } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default function Home() {
  const s = getSessionByToken(cookies().get(COOKIE)?.value);
  redirect(!s ? "/login" : s.role === "owner" ? "/admin" : "/portal");
}
