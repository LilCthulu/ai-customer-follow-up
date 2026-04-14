"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "assistant" | "user";
  content: string;
}

interface LeadData {
  name: string;
  email: string;
  business: string;
  message: string;
}

export default function ChatInterface({ leadData }: { leadData: LeadData }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    // Start the AI conversation with context from the form
    startConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startConversation = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [],
          leadData,
        }),
      });

      const data = await res.json();
      setMessages([{ role: "assistant", content: data.message }]);

      if (data.done) setDone(true);
    } catch {
      setMessages([
        {
          role: "assistant",
          content:
            "Thanks for reaching out! We'll review your submission and get back to you within 24 hours.",
        },
      ]);
      setDone(true);
    }
    setLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading || done) return;

    const userMsg: Message = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          leadData,
        }),
      });

      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.message }]);

      if (data.done) setDone(true);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content:
            "Thanks for the info! Someone from our team will follow up within 24 hours with a detailed plan.",
        },
      ]);
      setDone(true);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-bold">
          AI
        </div>
        <div>
          <p className="text-sm font-semibold text-secondary">
            AutomateAI Assistant
          </p>
          <p className="text-xs text-muted">
            Learning about your business needs
          </p>
        </div>
      </div>

      <div className="min-h-[200px] max-h-[400px] overflow-y-auto space-y-3 mb-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${
                m.role === "user"
                  ? "bg-primary text-white rounded-br-sm"
                  : "bg-gray-100 text-secondary rounded-bl-sm"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm text-sm text-muted">
              <span className="animate-pulse">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {!done && (
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your response..."
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-lg border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition text-sm disabled:opacity-50"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-5 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 text-sm"
          >
            Send
          </button>
        </div>
      )}

      {done && (
        <div className="text-center py-4 bg-green-50 rounded-lg">
          <p className="text-sm text-green-700 font-medium">
            ✅ We&apos;ll reach out within 24 hours with a detailed plan!
          </p>
        </div>
      )}
    </div>
  );
}
