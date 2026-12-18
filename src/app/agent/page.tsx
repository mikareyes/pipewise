"use client";

import { useState } from "react";

interface Msg { role: "user" | "assistant"; content: string; toolCalls?: { name: string; output: unknown }[] }

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const next: Msg[] = [...messages, { role: "user", content: input }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }),
      });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.text ?? data.error, toolCalls: data.toolCalls }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Assistant</h1>
      <div className="chat">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.content}
            {m.toolCalls?.map((t, j) => (
              <pre key={j}>{t.name}: {JSON.stringify(t.output, null, 2)}</pre>
            ))}
          </div>
        ))}
        <form onSubmit={send} style={{ display: "flex", gap: 8 }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Pipewise…" style={{ flex: 1 }} />
          <button type="submit" disabled={busy}>{busy ? "…" : "Send"}</button>
        </form>
      </div>
    </>
  );
}
