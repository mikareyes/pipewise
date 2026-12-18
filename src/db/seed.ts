import { eq } from "drizzle-orm";
import type { DB } from "./index";
import { companies, contacts, users } from "./schema";
import { hashPassword } from "@/lib/password";

export const DEMO_USER = { email: "demo@pipewise.dev", password: "demo1234", name: "Dana Ortiz" };

export async function seed(db: DB) {
  const [existing] = await db.select().from(users).where(eq(users.email, DEMO_USER.email));
  if (existing) return existing;
  const [user] = await db
    .insert(users)
    .values({ email: DEMO_USER.email, name: DEMO_USER.name, passwordHash: hashPassword(DEMO_USER.password) })
    .returning();

  const [acme] = await db.insert(companies).values({ ownerId: user.id, name: "Acme Logistics", domain: "acmelogistics.com", industry: "Logistics" }).returning();
  const [bloom] = await db.insert(companies).values({ ownerId: user.id, name: "Bloom Dental", domain: "bloomdental.co", industry: "Healthcare" }).returning();

  await db.insert(contacts).values([
    { ownerId: user.id, companyId: acme.id, firstName: "Priya", lastName: "Shah", email: "priya@acmelogistics.com", title: "VP Operations" },
    { ownerId: user.id, companyId: acme.id, firstName: "Tom", lastName: "Becker", email: "tom@acmelogistics.com", title: "Procurement Lead" },
    { ownerId: user.id, companyId: bloom.id, firstName: "Grace", lastName: "Lin", email: "grace@bloomdental.co", title: "Office Manager" },
  ]);
  return user;
}
