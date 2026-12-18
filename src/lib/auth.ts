import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import { verifyPassword } from "./password";

const COOKIE = "pw_session";
const SESSION_DAYS = 14;

export async function signIn(email: string, password: string): Promise<User | null> {
  const db = getDb();
  const user = db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).get();
  if (!user || !verifyPassword(password, user.passwordHash)) return null;
  const id = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
  db.insert(sessions).values({ id, userId: user.id, expiresAt }).run();
  (await cookies()).set(COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", expires: new Date(expiresAt) });
  return user;
}

export async function signOut() {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id) getDb().delete(sessions).where(eq(sessions.id, id)).run();
  jar.delete(COOKIE);
}

/** The signed-in user for this request, or null. */
export async function getCurrentUser(): Promise<User | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  const row = getDb()
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, id), gt(sessions.expiresAt, new Date().toISOString())))
    .get();
  return row?.user ?? null;
}
