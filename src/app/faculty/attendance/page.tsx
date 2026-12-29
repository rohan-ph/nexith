"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCheck, Save, Search } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, PageHeader, Select, Skeleton } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyAttendancePage() {
  const [data, setData] = useState<any>(null);
  const [courseId, setCourseId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slotLabel, setSlotLabel] = useState("09:15-10:15");
  const [search, setSearch] = useState("");
  const [marks, setMarks] = useState<Record<string, "PRESENT" | "ABSENT" | "OD">>({});
  const [saving, setSaving] = useState(false);

  const load = () =>
    fetch("/api/faculty", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        const paramCourse = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("courseId") : null;
        const target = d.courses?.find((c: any) => c.id === paramCourse) || d.courses?.[0];
        if (target && !courseId) {
          setCourseId(target.id);
          const init: Record<string, "PRESENT"> = {};
          for (const e of target.enrollments) init[e.id] = "PRESENT";
          setMarks(init);
        }
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const courses: any[] = data.courses || [];
  const active = courses.find((c) => c.id === courseId) || courses[0];
  const enrollments = (active?.enrollments || []).filter((e: any) =>
    `${e.student.user.name} ${e.student.regNo}`.toLowerCase().includes(search.toLowerCase())
  );

  const markAll = (status: "PRESENT" | "ABSENT") => {
    const next: Record<string, "PRESENT" | "ABSENT" | "OD"> = {};
    for (const e of active?.enrollments || []) next[e.id] = status;
    setMarks(next);
  };

  const save = async () => {
    if (!active) return;
    setSaving(true);
    const records = active.enrollments.map((e: any) => ({
      enrollmentId: e.id,
      status: marks[e.id] || "PRESENT",
    }));
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markAttendance", courseId: active.id, date, slotLabel, records }),
    });
    setSaving(false);
    if (res.ok) {
      toast.success(`Saved attendance for ${records.length} students on ${date}!`);
      load();
    } else toast.error("Failed to save attendance.");
  };

  const presentCount = (active?.enrollments || []).filter((e: any) => (marks[e.id] || "PRESENT") !== "ABSENT").length;

  return (
    <PortalShell>
      <PageHeader
        title="Mark Student Attendance"
        subtitle="Select course & class slot, toggle Present / Absent / OD, and save directly to student records"
        action={
          <Button size="sm" onClick={save} disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Attendance"}
          </Button>
        }
      />

      <Card className="mb-6 p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Course</label>
            <Select
              value={courseId}
              onChange={(e) => {
                setCourseId(e.target.value);
                const c = courses.find((x) => x.id === e.target.value);
                const init: Record<string, "PRESENT"> = {};
                for (const enr of c?.enrollments || []) init[enr.id] = "PRESENT";
                setMarks(init);
              }}
            >
              {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Date</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Time Slot</label>
            <Select value={slotLabel} onChange={(e) => setSlotLabel(e.target.value)}>
              <option value="09:15-10:15">09:15 – 10:15</option>
              <option value="10:15-11:15">10:15 – 11:15</option>
              <option value="11:30-12:30">11:30 – 12:30</option>
              <option value="14:00-15:00">14:00 – 15:00</option>
              <option value="14:00-16:00">14:00 – 16:00 (Lab)</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Search Student</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or Reg No" />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title={`${active?.code} — ${active?.title}`}
          subtitle={`${presentCount} / ${active?.enrollments?.length || 0} marked Present/OD`}
          action={
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => markAll("PRESENT")}><CheckCheck className="w-3.5 h-3.5" /> All Present</Button>
              <Button variant="outline" size="sm" onClick={() => markAll("ABSENT")}>All Absent</Button>
            </div>
          }
        />
        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {enrollments.map((enr: any) => {
            const st = marks[enr.id] || "PRESENT";
            const total = enr.attendance.length;
            const pres = enr.attendance.filter((a: any) => ["PRESENT", "OD", "MEDICAL"].includes(a.status)).length;
            const pct = total ? ((pres / total) * 100).toFixed(1) : "100.0";
            return (
              <div key={enr.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{enr.student.user.name}</p>
                    <Badge tone={Number(pct) < data.threshold ? "danger" : "success"}>{pct}% overall</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{enr.student.regNo} · {pres}/{total} classes attended</p>
                </div>
                <div className="flex gap-2">
                  {(["PRESENT", "ABSENT", "OD"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setMarks((prev) => ({ ...prev, [enr.id]: s }))}
                      className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        st === s
                          ? s === "PRESENT"
                            ? "bg-[#16A34A] text-white"
                            : s === "ABSENT"
                            ? "bg-[#DC2626] text-white"
                            : "bg-[#2563EB] text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-[#64748B] hover:bg-slate-200"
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
    </PortalShell>
  );
}
