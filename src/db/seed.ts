import { eq } from "drizzle-orm";
import type { DB } from "./index";
import { companies, contacts, users } from "./schema";
import { hashPassword } from "@/lib/password";

export const DEMO_USER = { email: "demo@pipewise.dev", password: "demo1234", name: "Dana Ortiz" };

export function seed(db: DB) {
  const existing = db.select().from(users).where(eq(users.email, DEMO_USER.email)).get();
  if (existing) return existing;
  const now = new Date().toISOString();
  const user = db
    .insert(users)
    .values({ email: DEMO_USER.email, name: DEMO_USER.name, passwordHash: hashPassword(DEMO_USER.password), createdAt: now })
    .returning()
    .get();

  const acme = db.insert(companies).values({ ownerId: user.id, name: "Acme Logistics", domain: "acmelogistics.com", industry: "Logistics", createdAt: now, updatedAt: now }).returning().get();
  const bloom = db.insert(companies).values({ ownerId: user.id, name: "Bloom Dental", domain: "bloomdental.co", industry: "Healthcare", createdAt: now, updatedAt: now }).returning().get();

  db.insert(contacts).values([
    { ownerId: user.id, companyId: acme.id, firstName: "Priya", lastName: "Shah", email: "priya@acmelogistics.com", title: "VP Operations", createdAt: now, updatedAt: now },
    { ownerId: user.id, companyId: acme.id, firstName: "Tom", lastName: "Becker", email: "tom@acmelogistics.com", title: "Procurement Lead", createdAt: now, updatedAt: now },
    { ownerId: user.id, companyId: bloom.id, firstName: "Grace", lastName: "Lin", email: "grace@bloomdental.co", title: "Office Manager", createdAt: now, updatedAt: now },
  ]).run();
  return user;
}
