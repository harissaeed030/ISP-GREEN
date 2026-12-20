import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "NEXUS | ISP Operations", description: "ISP management and customer operations platform" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
