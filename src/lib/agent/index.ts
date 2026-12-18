import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { findTool, tools, type ToolContext } from "./tools";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AgentReply {
  text: string;
  toolCalls: { name: string; input: unknown; output: unknown }[];
}

const MAX_STEPS = 6;

function systemPrompt(ctx: ToolContext) {
  return [
    "You are Pipewise Assistant, the AI helper inside a lightweight CRM for small sales teams.",
    `You are acting on behalf of ${ctx.user.name} (${ctx.user.email}), whose timezone is ${ctx.user.timezone}.`,
    `Today is ${new Date().toISOString().slice(0, 10)}.`,
    "Use the tools to look things up or take actions. Be brief and concrete.",
  ].join("\n");
}

async function runTool(name: string, input: unknown, ctx: ToolContext) {
  const tool = findTool(name);
  if (!tool) return { error: `Unknown tool ${name}` };
  const parsed = tool.input.safeParse(input);
  if (!parsed.success) return { error: parsed.error.message };
  try {
    return await tool.run(parsed.data, ctx);
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Run one assistant turn. Uses Claude when ANTHROPIC_API_KEY is set; otherwise falls
 * back to offline mode, which handles a few simple requests with the same tools so
 * the app works in development without a key.
 */
export async function runAgent(history: ChatMessage[], ctx: ToolContext): Promise<AgentReply> {
  if (!process.env.ANTHROPIC_API_KEY) return runOffline(history, ctx);

  const client = new Anthropic();
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5";
  const toolDefs = tools.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: z.toJSONSchema(t.input) as Anthropic.Tool.InputSchema,
  }));
  const messages: Anthropic.MessageParam[] = history.map((m) => ({ role: m.role, content: m.content }));
  const toolCalls: AgentReply["toolCalls"] = [];

  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await client.messages.create({ model, max_tokens: 1024, system: systemPrompt(ctx), tools: toolDefs, messages });
    messages.push({ role: "assistant", content: res.content });
    const uses = res.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    if (res.stop_reason !== "tool_use" || uses.length === 0) {
      const text = res.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("\n");
      return { text, toolCalls };
    }
    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const use of uses) {
      const output = await runTool(use.name, use.input, ctx);
      toolCalls.push({ name: use.name, input: use.input, output });
      results.push({ type: "tool_result", tool_use_id: use.id, content: JSON.stringify(output) });
    }
    messages.push({ role: "user", content: results });
  }
  return { text: "I stopped after too many steps. Try a more specific request.", toolCalls };
}

async function runOffline(history: ChatMessage[], ctx: ToolContext): Promise<AgentReply> {
  const last = history.at(-1)?.content.trim() ?? "";
  const find = last.match(/^(?:find|search)\s+(.+)$/i);
  if (find) {
    const output = await runTool("search_contacts", { query: find[1] }, ctx);
    return { text: `Here's what I found for "${find[1]}".`, toolCalls: [{ name: "search_contacts", input: { query: find[1] }, output }] };
  }
  if (/compan/i.test(last)) {
    const output = await runTool("list_companies", {}, ctx);
    return { text: "Here are your companies.", toolCalls: [{ name: "list_companies", input: {}, output }] };
  }
  return {
    text: `Offline mode (no ANTHROPIC_API_KEY). Try "find <name>" or "list companies". Available tools: ${tools.map((t) => t.name).join(", ")}.`,
    toolCalls: [],
  };
}
