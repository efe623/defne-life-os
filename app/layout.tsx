import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Life OS — Your day, in focus", description: "A calmer command center for what matters today." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
