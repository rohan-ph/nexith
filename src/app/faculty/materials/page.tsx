"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { BookOpen, FileText, PlayCircle, Plus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyMaterialsPage() {
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [unit, setUnit] = useState("Unit 1");
  const [type, setType] = useState("NOTES");
  const [fileName, setFileName] = useState("");

  const load = () =>
    fetch("/api/faculty", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.courses?.length && !courseId) setCourseId(d.courses[0].id);
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "addMaterial", courseId, title, unit, type, fileName }),
    });
    if (res.ok) {
      toast.success("Material uploaded and visible to students!");
      setOpen(false);
      setTitle("");
      setFileName("");
      load();
    } else toast.error("Upload failed.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const courses: any[] = data.courses || [];

  return (
    <PortalShell>
      <PageHeader
        title="Course Materials"
        subtitle="Upload lecture notes, slides, video resources, syllabus copies & previous question papers"
        action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="w-4 h-4" /> Upload Material</Button>}
      />

      <div className="space-y-5">
        {courses.map((c) => (
          <Card key={c.id}>
            <CardHeader title={`${c.code} — ${c.title}`} subtitle={`${c.materials.length} uploaded resource(s)`} action={<Badge tone="navy">{c.credits} cr</Badge>} />
            <div className="p-5 space-y-2.5">
              {c.materials.length === 0 ? (
                <p className="text-xs text-[#64748B]">No materials uploaded yet.</p>
              ) : (
                c.materials.map((m: any) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-[#102A56]/6 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center">
                        {m.type === "VIDEO" ? <PlayCircle className="w-4 h-4" /> : m.type === "NOTES" ? <BookOpen className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{m.title}</p>
                        <p className="text-xs text-[#64748B]">{m.unit} · {m.fileName} · {formatDateShort(m.uploadedAt)}</p>
                      </div>
                    </div>
                    <Badge tone="blue">{m.type}</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Upload Course Material">
        <form onSubmit={submit} className="space-y-4">
          <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
          </Select>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Material Title *" required />
          <div className="grid grid-cols-2 gap-3">
            <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit 1 / Archive" required />
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="NOTES">Lecture Notes</option>
              <option value="SLIDES">Slides (PPT/PDF)</option>
              <option value="QUESTION_PAPER">Question Paper</option>
              <option value="VIDEO">Video Link</option>
              <option value="SYLLABUS">Syllabus</option>
            </Select>
          </div>
          <Input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="File name (e.g., cs301_unit3_notes.pdf)" required />
          <Button type="submit" className="w-full">Upload to Course</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
