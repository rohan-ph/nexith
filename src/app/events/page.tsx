"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, MapPin, Plus, Users } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton, Tabs, Textarea } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function EventsPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("events");
  const [propOpen, setPropOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState("TECHNICAL");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [budget, setBudget] = useState("5000");
  const [desc, setDesc] = useState("");

  const load = () => fetch("/api/events", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const register = async (eventId: string) => {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "registerEvent", eventId }),
    });
    if (res.ok) {
      toast.success("Registered for event!");
      load();
    }
  };

  const joinClub = async (clubId: string) => {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "joinClub", clubId }),
    });
    if (res.ok) {
      toast.success("Joined club!");
      load();
    }
  };

  const propose = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "proposeEvent", title, category: cat, proposedDate: date, budget: Number(budget), description: desc }),
    });
    if (res.ok) {
      toast.success("Event proposal submitted.");
      setPropOpen(false);
      setTitle("");
      setDesc("");
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="Events & Clubs"
        subtitle="Discover hackathons, workshops, cultural & tech festivals, clubs, and certificates"
        action={<Button size="sm" onClick={() => setPropOpen(true)}><Plus className="w-3.5 h-3.5" /> Propose Event</Button>}
      />

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "events", label: "Campus Events", count: data.events?.length || 0 },
            { id: "clubs", label: "Clubs & Chapters", count: data.clubs?.length || 0 },
            { id: "proposals", label: "Event Proposals", count: data.proposals?.length || 0 },
          ]}
        />
      </div>

      {tab === "events" && (
        <div className="grid md:grid-cols-2 gap-5">
          {(data.events || []).map((ev: any) => {
            const registered = ev.registrations?.length > 0;
            return (
              <Card key={ev.id} className="overflow-hidden flex flex-col">
                <div className="h-2 bg-[#102A56]" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <Badge tone="gold">{ev.category}</Badge>
                      <Badge tone={ev.status === "ONGOING" ? "success" : ev.status === "COMPLETED" ? "neutral" : "blue"}>{ev.status}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{ev.title}</h3>
                    <p className="text-xs text-[#64748B] mt-1">{ev.description}</p>
                    <div className="mt-3 space-y-1 text-xs text-[#475569] dark:text-slate-300">
                      <p className="inline-flex items-center gap-1.5 mr-4"><CalendarDays className="w-3.5 h-3.5 text-[#64748B]" /> {formatDateShort(ev.date)} · {ev.time}</p>
                      <p className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#64748B]" /> {ev.venue}</p>
                      <p className="inline-flex items-center gap-1.5 text-[#64748B]"><Users className="w-3.5 h-3.5" /> {ev._count.registrations} / {ev.totalSeats} seats filled · {ev.clubName}</p>
                    </div>
                  </div>
                  {registered ? (
                    <Badge tone="success" className="self-start">Registered ✓</Badge>
                  ) : ev.status !== "COMPLETED" ? (
                    <Button size="sm" onClick={() => register(ev.id)} className="self-start">Register Now</Button>
                  ) : (
                    <Badge>Completed</Badge>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "clubs" && (
        <div className="grid md:grid-cols-3 gap-4">
          {(data.clubs || []).map((cl: any) => {
            const joined = cl.memberships?.length > 0;
            return (
              <Card key={cl.id}>
                <CardHeader title={cl.name} subtitle={`Coordinator: ${cl.coordinator}`} action={<Badge tone="blue">{cl.category}</Badge>} />
                <div className="p-5 space-y-3">
                  <p className="text-xs text-[#64748B]">{cl.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#64748B]">{cl._count.memberships} members</span>
                    {joined ? <Badge tone="success">Member ✓</Badge> : <Button size="sm" onClick={() => joinClub(cl.id)}>Join Club</Button>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "proposals" && (
        <div className="space-y-3">
          {(data.proposals || []).length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#64748B]">No proposals submitted yet.</Card>
          ) : (
            data.proposals.map((p: any) => (
              <Card key={p.id} className="p-4 flex justify-between items-center">
                <div>
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="text-xs text-[#64748B]">{p.category} · {p.proposedDate} · Budget ₹{p.budget.toLocaleString("en-IN")}</p>
                </div>
                <Badge tone="warning">{p.status}</Badge>
              </Card>
            ))
          )}
        </div>
      )}

      <Modal open={propOpen} onClose={() => setPropOpen(false)} title="Propose a Campus Event">
        <form onSubmit={propose} className="space-y-3">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event Title" required />
          <Select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="TECHNICAL">Technical</option>
            <option value="CULTURAL">Cultural</option>
            <option value="WORKSHOP">Workshop</option>
            <option value="HACKATHON">Hackathon</option>
            <option value="SPORTS">Sports</option>
          </Select>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          <Input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Estimated Budget (INR)" />
          <Textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Event objectives and plan..." required />
          <Button type="submit" className="w-full">Submit Proposal</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
