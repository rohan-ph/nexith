"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Megaphone } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, PageHeader, Select, Skeleton, Tabs, Textarea } from "@/components/ui";
import { formatTimeAgo } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyNoticesPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("notices");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("ACADEMICS");

  const load = () => fetch("/api/faculty", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "publishAnnouncement", title, content, category }),
    });
    if (res.ok) {
      toast.success("Announcement published to Students & Parents!");
      setTitle("");
      setContent("");
      load();
    }
  };

  const reviewLeave = async (id: string, decision: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reviewLeave", id, decision }),
    });
    if (res.ok) {
      toast.success(`Leave ${decision.toLowerCase()}! QR pass updated automatically.`);
      load();
    }
  };

  const resolveDisc = async (id: string, status: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolveDiscrepancy", id, status }),
    });
    if (res.ok) {
      toast.success(`Discrepancy ${status.toLowerCase()}.`);
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="Notices & Student Approvals"
        subtitle="Publish class announcements and approve hostel leave or attendance correction requests"
      />

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "notices", label: "Announcements", count: data.announcements?.length || 0 },
            { id: "leaves", label: "Hostel Leave Requests", count: data.leaves?.length || 0 },
            { id: "discrepancies", label: "Attendance Corrections", count: data.discrepancies?.length || 0 },
          ]}
        />
      </div>

      {tab === "notices" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 h-fit">
            <CardHeader title="Post Announcement" action={<Megaphone className="w-4 h-4 text-[#D4A843]" />} />
            <form onSubmit={publish} className="p-5 space-y-3">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Notice title *" required />
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="ACADEMICS">Academics</option>
                <option value="EVENTS">Events</option>
                <option value="RESEARCH">Research</option>
                <option value="INNOVATION">Innovation</option>
                <option value="GENERAL">General</option>
              </Select>
              <Textarea rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Announcement message..." required />
              <Button type="submit" className="w-full">Publish Notice</Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader title="Published Notices" />
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
              {(data.announcements || []).map((a: any) => (
                <div key={a.id} className="py-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{a.title}</p>
                    <Badge tone="blue">{a.category}</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">{a.content}</p>
                  <p className="text-[10px] text-[#94A3B8] mt-1">{formatTimeAgo(a.publishedAt)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "leaves" && (
        <div className="space-y-3">
          {(data.leaves || []).map((lv: any) => (
            <Card key={lv.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="navy">{lv.leaveType.replaceAll("_", " ")}</Badge>
                  <Badge tone={lv.status === "APPROVED" ? "success" : lv.status === "REJECTED" ? "danger" : "warning"}>{lv.status}</Badge>
                </div>
                <p className="text-sm font-semibold mt-1.5">{lv.student.user.name} ({lv.student.regNo}) → {lv.visitingPlace}</p>
                <p className="text-xs text-[#64748B]">{lv.fromDate} ({lv.fromTime}) to {lv.toDate} ({lv.toTime}) · {lv.reason}</p>
              </div>
              {lv.status !== "APPROVED" && lv.status !== "REJECTED" && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => reviewLeave(lv.id, "APPROVED")}>Approve & Issue QR</Button>
                  <Button size="sm" variant="danger" onClick={() => reviewLeave(lv.id, "REJECTED")}>Reject</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "discrepancies" && (
        <div className="space-y-3">
          {(data.discrepancies || []).length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#64748B]">No attendance discrepancy requests right now.</Card>
          ) : (
            data.discrepancies.map((d: any) => (
              <Card key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">{d.student.user.name} ({d.student.regNo}) · {d.course.code}</p>
                  <p className="text-xs text-[#64748B]">{d.date} — {d.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={d.status === "APPROVED" ? "success" : d.status === "REJECTED" ? "danger" : "warning"}>{d.status}</Badge>
                  {d.status === "PENDING" && (
                    <>
                      <Button size="sm" onClick={() => resolveDisc(d.id, "APPROVED")}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => resolveDisc(d.id, "REJECTED")}>Reject</Button>
                    </>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </PortalShell>
  );
}
