"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const user = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!user) return "Wrong email or password.";
  redirect("/");
}

export async function logout() {
  await signOut();
  redirect("/login");
}
