"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { KnowledgeFiles } from "@/components/knowledge-files";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatResponse = {
  reply: string;
};

export default function ChatPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = message.trim();
    if (!content || sending) return;

    const userMessage: ChatMessage = { role: "user", content };
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setMessage("");
    setError(null);
    setSending(true);

    try {
      const result = await apiFetch<ChatResponse>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ messages: conversation.slice(-20) }),
      });
      setMessages((current) => [
        ...current,
        { role: "assistant", content: result.reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not get an AI response.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Assistant</h1>
        <p className="text-sm text-slate-600">
          Ask Gemini a question and manage your workspace files.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="space-y-4">
          <div
            aria-live="polite"
            className="min-h-96 space-y-3 rounded-xl border bg-white p-5"
          >
            {messages.length === 0 && (
              <p className="py-12 text-center text-sm text-slate-500">
                Start a conversation with your AI assistant.
              </p>
            )}
            {messages.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-4 py-3 text-sm ${
                    item.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-900"
                  }`}
                >
                  {item.content}
                </p>
              </div>
            ))}
            {sending && (
              <p className="text-sm text-slate-500" role="status">
                Gemini is thinking...
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={send} className="flex gap-2">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask a question..."
              aria-label="Message"
              className="flex-1 rounded-md border px-3 py-2"
            />
            <Button type="submit" disabled={sending || !message.trim()}>
              {sending ? "Sending..." : "Send"}
            </Button>
          </form>
        </section>

        <aside>
          <KnowledgeFiles />
        </aside>
      </div>
    </div>
  );
}
