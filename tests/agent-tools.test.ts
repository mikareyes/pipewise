import { describe, expect, it } from "vitest";
import { openDb } from "@/db";
import { seed } from "@/db/seed";
import { runAgent } from "@/lib/agent";
import { addNote, listCompanies, searchContacts } from "@/lib/agent/tools";

async function setup() {
  const db = await openDb("memory://");
  const user = await seed(db);
  return { db, user };
}

describe("assistant tools", () => {
  it("searches contacts by company name", async () => {
    const ctx = await setup();
    const rows = (await searchContacts.run({ query: "Acme" }, ctx)) as { email: string }[];
    expect(rows.map((r) => r.email).sort()).toEqual(["priya@acmelogistics.com", "tom@acmelogistics.com"]);
  });

  it("lists companies", async () => {
    const ctx = await setup();
    const rows = (await listCompanies.run({}, ctx)) as { name: string }[];
    expect(rows).toHaveLength(2);
  });

  it("adds a note", async () => {
    const ctx = await setup();
    const note = (await addNote.run({ body: "Follow up next week" }, ctx)) as { body: string };
    expect(note.body).toBe("Follow up next week");
  });

  it("answers in offline mode without an API key", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const reply = await runAgent([{ role: "user", content: "find Grace" }], await setup());
    expect(reply.toolCalls[0]?.name).toBe("search_contacts");
  });
});
