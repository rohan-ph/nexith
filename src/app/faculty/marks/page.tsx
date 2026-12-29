"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, PageHeader, Select, Skeleton } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyMarksPage() {
  const [data, setData] = useState<any>(null);
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [semesterCode, setSemesterCode] = useState("SEM-V");
  const [internal, setInternal] = useState("34");
  const [external, setExternal] = useState("48");
  const [saving, setSaving] = useState(false);

  const load = () =>
    fetch("/api/faculty", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.courses?.length && !courseId) setCourseId(d.courses[0].id);
        if (d.students?.length && !studentId) setStudentId(d.students[0].id);
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "saveExamMarks",
        courseId,
        studentId,
        semesterCode,
        internalObtained: Number(internal),
        externalObtained: Number(external),
      }),
    });
    setSaving(false);
    const out = await res.json();
    if (res.ok) {
      toast.success(`Marks saved! Total ${out.result.totalMarks}/100 · Grade ${out.result.grade} · CGPA recalculated.`);
      load();
    } else toast.error(out.error || "Failed to save marks.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const courses: any[] = data.courses || [];
  const active = courses.find((c) => c.id === courseId) || courses[0];
  const totalPreview = Math.min(100, Number(internal || 0) + Number(external || 0));

  return (
    <PortalShell>
      <PageHeader
        title="Exam Marks Entry"
        subtitle="Enter internal (max 40) and external (max 60) marks — grades & student CGPA update automatically"
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 h-fit">
          <CardHeader title="Enter / Update Marks" subtitle="Saved live to Student & Parent portals" />
          <form onSubmit={submit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Course</label>
              <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Student</label>
              <Select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {(data.students || []).map((s: any) => <option key={s.id} value={s.id}>{s.regNo} — {s.name}</option>)}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Semester</label>
              <Select value={semesterCode} onChange={(e) => setSemesterCode(e.target.value)}>
                <option value="SEM-V">SEM-V</option>
                <option value="SEM-IV">SEM-IV</option>
                <option value="SEM-III">SEM-III</option>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Internal (0–40)</label>
                <Input type="number" min={0} max={40} value={internal} onChange={(e) => setInternal(e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">External (0–60)</label>
                <Input type="number" min={0} max={60} value={external} onChange={(e) => setExternal(e.target.value)} required />
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between text-sm">
              <span className="text-[#64748B]">Total Preview</span>
              <span className="font-bold text-[#102A56] dark:text-blue-300">{totalPreview} / 100</span>
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Marks & Recalculate CGPA"}
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title={`Recorded Marks — ${active?.code || ""}`} subtitle="All saved exam results for this course" />
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {(active?.examResults || []).length === 0 ? (
              <p className="p-6 text-xs text-[#64748B]">No exam results entered yet for this course.</p>
            ) : (
              active.examResults.map((r: any) => (
                <div key={r.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="text-sm font-semibold">{r.student.user.name} <span className="text-xs font-normal text-[#64748B]">({r.student.regNo})</span></p>
                    <p className="text-[#64748B]">{r.semesterCode} · Internal {r.internalObtained}/40 · External {r.externalObtained}/60</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{r.totalMarks}/100</span>
                    <Badge tone={r.status === "PASS" ? "success" : "danger"}>{r.grade} ({r.gradePoint})</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}
