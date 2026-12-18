import { z } from "zod";
import { and, eq, ilike, or } from "drizzle-orm";
import type { DB } from "@/db";
import { companies, contacts, notes, type User } from "@/db/schema";

/**
 * Tools the assistant can call on behalf of the signed-in user.
 * To give the assistant a new capability, add a tool here: a name, a description
 * the model reads, a zod input schema, and a run function scoped to `ctx.user`.
 */
export interface ToolContext {
  db: DB;
  user: User;
}

export interface Tool<I extends z.ZodType = z.ZodType> {
  name: string;
  description: string;
  input: I;
  run: (input: z.infer<I>, ctx: ToolContext) => Promise<unknown> | unknown;
}

function defineTool<I extends z.ZodType>(tool: Tool<I>): Tool<I> {
  return tool;
}

export const searchContacts = defineTool({
  name: "search_contacts",
  description: "Search the user's contacts by name, email, or company name. Returns up to 20 matches.",
  input: z.object({ query: z.string().describe("Free text to match") }),
  run: ({ query }, { db, user }) => {
    const q = `%${query}%`;
    return db
      .select({
        id: contacts.id,
        firstName: contacts.firstName,
        lastName: contacts.lastName,
        email: contacts.email,
        title: contacts.title,
        company: companies.name,
      })
      .from(contacts)
      .leftJoin(companies, eq(companies.id, contacts.companyId))
      .where(
        and(
          eq(contacts.ownerId, user.id),
          or(ilike(contacts.firstName, q), ilike(contacts.lastName, q), ilike(contacts.email, q), ilike(companies.name, q)),
        ),
      )
      .limit(20);
  },
});

export const listCompanies = defineTool({
  name: "list_companies",
  description: "List the companies in the user's CRM.",
  input: z.object({}),
  run: (_input, { db, user }) => db.select().from(companies).where(eq(companies.ownerId, user.id)),
});

export const addNote = defineTool({
  name: "add_note",
  description: "Save a note, optionally attached to a contact.",
  input: z.object({ body: z.string().min(1), contactId: z.number().int().optional() }),
  run: async ({ body, contactId }, { db, user }) => {
    const [note] = await db.insert(notes).values({ ownerId: user.id, contactId, body }).returning();
    return note;
  },
});

export const tools: Tool[] = [searchContacts, listCompanies, addNote];

export function findTool(name: string): Tool | undefined {
  return tools.find((t) => t.name === name);
}
