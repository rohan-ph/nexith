"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Button, Card, CardHeader, Input, PageHeader, Skeleton, Textarea } from "@/components/ui";
import { formatTimeAgo } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function MentorPage() {
  const [data, setData] = useState<any>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const load = () => fetch("/api/academics", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "messageMentor", subject, body }),
    });
    if (res.ok) {
      toast.success("Message sent to your mentor.");
      setSubject("");
      setBody("");
      load();
    } else {
      toast.error("Failed to send message.");
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const mentor = data.student?.mentor;
  const messages: any[] = data.mentorMessages || [];

  return (
    <PortalShell>
      <PageHeader title="Mentor / Proctor" subtitle="Academic counseling, contact details, and direct messaging" />

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-5 h-fit">
          {mentor ? (
            <div className="space-y-3">
              <div className="h-14 w-14 rounded-2xl bg-[#102A56] text-white font-bold text-lg flex items-center justify-center">
                {mentor.user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{mentor.user.name}</h3>
                <p className="text-xs text-[#64748B]">{mentor.designation}</p>
              </div>
              <div className="space-y-2 text-xs pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#64748B]" /> Cabin {mentor.cabin}</p>
                <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#64748B]" /> {mentor.user.email}</p>
                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#64748B]" /> {mentor.user.phone}</p>
                <p className="text-[#64748B]">Office Hours: {mentor.officeHours}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">No mentor assigned.</p>
          )}
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader title="Direct Messages" subtitle="Conversation thread with your assigned mentor" />
          <div className="p-5 space-y-4">
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">No messages yet. Send a message below.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[#102A56] dark:text-blue-300">{m.fromUser.name} · {m.subject}</span>
                      <span className="text-[11px] text-[#94A3B8]">{formatTimeAgo(m.createdAt)}</span>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-slate-300">{m.body}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={send} className="space-y-3 pt-3 border-t border-[#E2E8F0] dark:border-slate-800">
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" required />
              <Textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message..." required />
              <Button type="submit" size="sm"><Send className="w-3.5 h-3.5" /> Send Message</Button>
            </form>
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}
