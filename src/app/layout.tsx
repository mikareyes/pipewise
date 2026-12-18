import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "./login/actions";
import "./globals.css";

export const metadata: Metadata = { title: "Pipewise", description: "A lightweight CRM with an AI assistant." };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body>
        <header>
          <strong>Pipewise</strong>
          <nav>
            {user && <Link href="/">Contacts</Link>}
            {user && <Link href="/agent">Assistant</Link>}
          </nav>
          {user ? (
            <form action={logout}>
              <span className="muted">{user.name} </span>
              <button type="submit">Sign out</button>
            </form>
          ) : (
            <Link href="/login">Sign in</Link>
          )}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
