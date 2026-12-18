"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} style={{ display: "grid", gap: 12, maxWidth: 320 }}>
      <h1>Sign in</h1>
      <input name="email" type="email" placeholder="Email" required defaultValue="demo@pipewise.dev" />
      <input name="password" type="password" placeholder="Password" required />
      <button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
    </form>
  );
}
