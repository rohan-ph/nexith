"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCheck, Megaphone, Plus, Users } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton, Tabs, Textarea } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("attendance");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<string, "PRESENT" | "ABSENT" | "OD">>({});

  const [annOpen, setAnnOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annCat, setAnnCat] = useState("ACADEMICS");

  const [asgOpen, setAsgOpen] = useState(false);
  const [asgTitle, setAsgTitle] = useState("");
  const [asgDesc, setAsgDesc] = useState("");
  const [asgDue, setAsgDue] = useState(new Date().toISOString().slice(0, 10));

  const load = () =>
    fetch("/api/faculty", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.courses?.length && !selectedCourseId) {
          setSelectedCourseId(d.courses[0].id);
          const init: Record<string, "PRESENT"> = {};
          for (const e of d.courses[0].enrollments) init[e.id] = "PRESENT";
          setMarks(init);
        }
      });

  useEffect(() => { load(); }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const courses: any[] = data.courses || [];
  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const markAllPresent = () => {
    if (!activeCourse) return;
    const next: Record<string, "PRESENT"> = {};
    for (const e of activeCourse.enrollments) next[e.id] = "PRESENT";
    setMarks(next);
  };

  const saveAttendance = async () => {
    if (!activeCourse) return;
    const records = activeCourse.enrollments.map((e: any) => ({
      enrollmentId: e.id,
      status: marks[e.id] || "PRESENT",
    }));
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markAttendance", courseId: activeCourse.id, date: attDate, records }),
    });
    if (res.ok) toast.success(`Attendance saved for ${records.length} students!`);
    else toast.error("Failed to save attendance.");
  };

  const publishAnn = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "publishAnnouncement", title: annTitle, content: annContent, category: annCat }),
    });
    if (res.ok) {
      toast.success("Announcement published!");
      setAnnOpen(false);
      setAnnTitle("");
      setAnnContent("");
    }
  };

  const createAsg = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "createAssignment", courseId: activeCourse.id, title: asgTitle, description: asgDesc, dueDate: asgDue, maxMarks: 20 }),
    });
    if (res.ok) {
      toast.success("Assignment created!");
      setAsgOpen(false);
      setAsgTitle("");
      setAsgDesc("");
      load();
    }
  };

  return (
    <PortalShell>
      <PageHeader
        title="Faculty & Mentor Console"
        subtitle="Fast attendance marking, assignments, evaluation, discrepancy approvals & announcements"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setAsgOpen(true)}><Plus className="w-3.5 h-3.5" /> New Assignment</Button>
            <Button size="sm" onClick={() => setAnnOpen(true)}><Megaphone className="w-3.5 h-3.5" /> Publish Notice</Button>
          </div>
        }
      />

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "attendance", label: "Mark Attendance" },
            { id: "discrepancies", label: "Discrepancies", count: data.discrepancies?.length || 0 },
            { id: "mentees", label: "Mentored Students", count: data.mentees?.length || 0 },
          ]}
        />
      </div>

      {tab === "attendance" && activeCourse && (
        <Card>
          <CardHeader
            title="Fast Attendance Marking"
            subtitle="Toggle Present / Absent / OD and submit in one click"
            action={
              <div className="flex flex-wrap gap-2">
                <Select className="w-48 h-9 text-xs" value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)}>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
                </Select>
                <Input type="date" className="w-38 h-9 text-xs" value={attDate} onChange={(e) => setAttDate(e.target.value)} />
                <Button variant="outline" size="sm" onClick={markAllPresent}><CheckCheck className="w-3.5 h-3.5" /> All Present</Button>
                <Button size="sm" onClick={saveAttendance}>Save Attendance</Button>
              </div>
            }
          />
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {activeCourse.enrollments.map((enr: any) => {
              const status = marks[enr.id] || "PRESENT";
              return (
                <div key={enr.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{enr.student.user.name}</p>
                    <p className="text-xs text-[#64748B]">{enr.student.regNo}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["PRESENT", "ABSENT", "OD"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setMarks((prev) => ({ ...prev, [enr.id]: s }))}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          status === s
                            ? s === "PRESENT" ? "bg-[#16A34A] text-white" : s === "ABSENT" ? "bg-[#DC2626] text-white" : "bg-[#2563EB] text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-[#64748B]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {tab === "discrepancies" && (
        <div className="space-y-3">
          {(data.discrepancies || []).length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#64748B]">No pending discrepancies.</Card>
          ) : (
            data.discrepancies.map((d: any) => (
              <Card key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{d.student.user.name} ({d.student.regNo}) · {d.course.code}</p>
                  <p className="text-xs text-[#64748B]">{d.date} — {d.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={d.status === "APPROVED" ? "success" : d.status === "REJECTED" ? "danger" : "warning"}>{d.status}</Badge>
                  {d.status === "PENDING" && (
                    <>
                      <Button size="sm" onClick={() => fetch("/api/faculty", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resolveDiscrepancy", id: d.id, status: "APPROVED" }) }).then(() => { toast.success("Approved"); load(); })}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => fetch("/api/faculty", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resolveDiscrepancy", id: d.id, status: "REJECTED" }) }).then(() => { toast.success("Rejected"); load(); })}>Reject</Button>
                    </>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "mentees" && (
        <div className="grid md:grid-cols-3 gap-4">
          {(data.mentees || []).map((m: any) => (
            <Card key={m.id} className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#102A56] dark:text-blue-300">{m.regNo}</span>
                <Users className="w-4 h-4 text-[#64748B]" />
              </div>
              <p className="text-sm font-semibold">{m.user.name}</p>
              <p className="text-xs text-[#64748B]">{m.department.code} · CGPA {m.cgpa}</p>
              {m.hostelLeaves?.length > 0 && <Badge tone="warning">{m.hostelLeaves.length} pending leave(s)</Badge>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={annOpen} onClose={() => setAnnOpen(false)} title="Publish Announcement">
        <form onSubmit={publishAnn} className="space-y-3">
          <Input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Title" required />
          <Select value={annCat} onChange={(e) => setAnnCat(e.target.value)}>
            <option value="ACADEMICS">Academics</option>
            <option value="EVENTS">Events</option>
            <option value="RESEARCH">Research</option>
            <option value="INNOVATION">Innovation</option>
            <option value="GENERAL">General</option>
          </Select>
          <Textarea rows={3} value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Announcement text..." required />
          <Button type="submit" className="w-full">Publish Now</Button>
        </form>
      </Modal>

      <Modal open={asgOpen} onClose={() => setAsgOpen(false)} title="Create Assignment">
        <form onSubmit={createAsg} className="space-y-3">
          <Input value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="Assignment Title" required />
          <Input type="date" value={asgDue} onChange={(e) => setAsgDue(e.target.value)} required />
          <Textarea rows={3} value={asgDesc} onChange={(e) => setAsgDesc(e.target.value)} placeholder="Instructions..." required />
          <Button type="submit" className="w-full">Create Assignment</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
