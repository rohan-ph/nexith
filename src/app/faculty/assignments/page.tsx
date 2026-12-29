"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Plus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton, Textarea } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyAssignmentsPage() {
  const [data, setData] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [maxMarks, setMaxMarks] = useState("20");

  const [grading, setGrading] = useState<any>(null);
  const [gradeMarks, setGradeMarks] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");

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

  const createAsg = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "createAssignment",
        courseId,
        title,
        description,
        dueDate,
        maxMarks: Number(maxMarks),
      }),
    });
    if (res.ok) {
      toast.success("Assignment question published to students!");
      setCreateOpen(false);
      setTitle("");
      setDescription("");
      load();
    } else toast.error("Failed to create assignment.");
  };

  const saveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/faculty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "evaluateSubmission",
        submissionId: grading.id,
        marks: Number(gradeMarks),
        feedback: gradeFeedback,
      }),
    });
    if (res.ok) {
      toast.success("Marks & feedback saved! Visible to student and parent.");
      setGrading(null);
      load();
    } else toast.error("Failed to save grade.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const courses: any[] = data.courses || [];
  const allAssignments = courses.flatMap((c) =>
    c.assignments.map((a: any) => ({ ...a, courseCode: c.code, courseTitle: c.title }))
  );

  return (
    <PortalShell>
      <PageHeader
        title="Assignments & Grading"
        subtitle="Add new assignment questions for students and evaluate submitted work with marks & feedback"
        action={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Assignment Question
          </Button>
        }
      />

      <div className="space-y-5">
        {allAssignments.map((a: any) => (
          <Card key={a.id}>
            <CardHeader
              title={a.title}
              subtitle={`${a.courseCode} — ${a.courseTitle} · Due ${formatDateShort(a.dueDate)} · Max ${a.maxMarks} marks`}
              action={<Badge tone="blue">{a.submissions.length} Submission(s)</Badge>}
            />
            <div className="p-5 space-y-4">
              <p className="text-xs text-[#475569] dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                <strong>Question / Instructions:</strong> {a.description}
              </p>

              {a.submissions.length === 0 ? (
                <p className="text-xs text-[#64748B]">No student submissions uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {a.submissions.map((sub: any) => (
                    <div key={sub.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{sub.student.user.name}</span>
                          <span className="text-xs text-[#64748B]">({sub.student.regNo})</span>
                          <Badge tone={sub.status === "EVALUATED" ? "success" : "warning"}>{sub.status}</Badge>
                        </div>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          File: {sub.fileName || "—"} {sub.marks != null ? `· Marks: ${sub.marks}/${a.maxMarks}` : ""}
                        </p>
                        {sub.feedback && <p className="text-xs text-[#16A34A] mt-0.5 inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {sub.feedback}</p>}
                      </div>
                      <Button
                        size="sm"
                        variant={sub.status === "EVALUATED" ? "outline" : "primary"}
                        onClick={() => {
                          setGrading({ ...sub, maxMarks: a.maxMarks, assignmentTitle: a.title });
                          setGradeMarks(sub.marks != null ? String(sub.marks) : "");
                          setGradeFeedback(sub.feedback || "");
                        }}
                      >
                        {sub.status === "EVALUATED" ? "Edit Grade" : "Grade Submission"}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Add Assignment Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Assignment Question">
        <form onSubmit={createAsg} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Course *</label>
            <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Assignment Title *</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Unit 3: B-Tree Insertion Analysis" required />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Assignment Questions / Instructions *</label>
            <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Write the full question(s) and submission format..." required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Due Date *</label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Max Marks *</label>
              <Input type="number" min={1} max={100} value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} required />
            </div>
          </div>
          <Button type="submit" className="w-full">Publish Assignment Question</Button>
        </form>
      </Modal>

      {/* Grade Submission Modal */}
      <Modal open={Boolean(grading)} onClose={() => setGrading(null)} title={`Evaluate: ${grading?.student?.user?.name || ""}`}>
        {grading && (
          <form onSubmit={saveGrade} className="space-y-4">
            <p className="text-xs text-[#64748B]">{grading.assignmentTitle} · File: {grading.fileName}</p>
            <div>
              <label className="block text-xs font-medium mb-1">Marks (out of {grading.maxMarks})</label>
              <Input type="number" min={0} max={grading.maxMarks} value={gradeMarks} onChange={(e) => setGradeMarks(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Faculty Feedback</label>
              <Textarea rows={3} value={gradeFeedback} onChange={(e) => setGradeFeedback(e.target.value)} placeholder="Provide constructive feedback..." />
            </div>
            <Button type="submit" className="w-full">Save Grade & Feedback</Button>
          </form>
        )}
      </Modal>
    </PortalShell>
  );
}
