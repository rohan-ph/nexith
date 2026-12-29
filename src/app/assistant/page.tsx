"use client";

import React, { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, Input, PageHeader } from "@/components/ui";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  sources?: string[];
}

const SUGGESTIONS = [
  "What is my next class?",
  "What is my attendance in Data Structures?",
  "How many classes should I attend to reach 75%?",
  "When is my next examination?",
  "Which assignments are pending?",
  "What is my outstanding fee balance?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Hello! I'm the **MYCAMPUS AI Assistant**. I answer questions strictly from your **authorized CampusLedger database records** — I never invent grades, dates, or balances. Ask me anything below!",
      sources: ["MYCAMPUS Live DB"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.answer || data.error || "Unable to fetch answer.", sources: data.sources },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalShell>
      <PageHeader
        title="CampusLedger AI Assistant"
        subtitle="Answers retrieved live from your authorized MYCAMPUS academic, exam, hostel & fee records"
      />

      <Card className="max-w-3xl flex flex-col min-h-[520px]">
        <div className="p-4 border-b border-[#E2E8F0] dark:border-slate-800 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              className="px-3 py-1.5 rounded-full text-xs border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px]">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#102A56] text-white"
                    : "bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[#0F172A] dark:text-slate-100"
                }`}
              >
                {m.role === "assistant" && (
                  <p className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D4A843] mb-1">
                    <Sparkles className="w-3 h-3" /> MYCAMPUS Assistant
                  </p>
                )}
                <p>{m.text.replaceAll("**", "")}</p>
                {m.sources && m.sources.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {m.sources.map((src) => <Badge key={src} tone="blue">{src}</Badge>)}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && <p className="text-xs text-[#64748B]">Querying authorized campus records...</p>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="p-4 border-t border-[#E2E8F0] dark:border-slate-800 flex gap-2"
        >
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about classes, attendance, exams, fees, or assignments..." />
          <Button type="submit" disabled={loading}><Send className="w-4 h-4" /> Ask</Button>
        </form>
      </Card>
    </PortalShell>
  );
}
