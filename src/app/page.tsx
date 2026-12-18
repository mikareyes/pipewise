import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companies, contacts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const rows = await (await getDb())
    .select({ c: contacts, company: companies.name })
    .from(contacts)
    .leftJoin(companies, eq(companies.id, contacts.companyId))
    .where(eq(contacts.ownerId, user.id))
    .orderBy(contacts.id);
  return (
    <>
      <h1>Contacts</h1>
      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Title</th><th>Company</th></tr>
        </thead>
        <tbody>
          {rows.map(({ c, company }) => (
            <tr key={c.id}>
              <td>{c.firstName} {c.lastName}</td>
              <td>{c.email}</td>
              <td>{c.title}</td>
              <td>{company ?? <span className="muted">None</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
