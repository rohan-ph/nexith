"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Clock, FileUp, UploadCloud } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, Input, Modal, PageHeader, Skeleton, Tabs, Textarea } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function AssignmentsPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState<any>(null);
  const [fileName, setFileName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    fetch("/api/academics", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !fileName.trim()) return;
    setSubmitting(true);
    const res = await fetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submitAssignment",
        assignmentId: selected.id,
        fileName: fileName.trim(),
        textContent: notes,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      toast.success("Assignment submitted successfully!");
      setSelected(null);
      setFileName("");
      setNotes("");
      load();
    } else {
      const err = await res.json();
      toast.error(err.error || "Upload failed");
    }
  };

  if (!data) {
    return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;
  }

  const all: any[] = data.assignments || [];
  const filtered = all.filter((a) => {
    if (tab === "pending") return !a.submission;
    if (tab === "submitted") return a.submission?.status === "SUBMITTED";
    if (tab === "evaluated") return a.submission?.status === "EVALUATED";
    return true;
  });

  return (
    <PortalShell>
      <PageHeader
        title="Digital Assignments"
        subtitle="Track deadlines, upload submissions, and review faculty feedback"
        action={
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "all", label: "All", count: all.length },
              { id: "pending", label: "Pending", count: all.filter((a) => !a.submission).length },
              { id: "submitted", label: "Submitted", count: all.filter((a) => a.submission?.status === "SUBMITTED").length },
              { id: "evaluated", label: "Evaluated", count: all.filter((a) => a.submission?.status === "EVALUATED").length },
            ]}
          />
        }
      />

      <div className="grid gap-4">
        {filtered.map((a) => {
          const isOverdue = !a.submission && new Date(a.dueDate) < new Date();
          return (
            <Card key={a.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <Badge tone="blue">{a.courseCode}</Badge>
                    <Badge tone={a.submission?.status === "EVALUATED" ? "success" : a.submission ? "blue" : isOverdue ? "danger" : "warning"}>
                      {a.submission?.status ?? (isOverdue ? "OVERDUE" : "PENDING")}
                    </Badge>
                    <span className="text-[11px] text-[#64748B]">Max {a.maxMarks} marks · {a.weightage}% weightage</span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-[#0F172A] dark:text-white">{a.title}</h3>
                  <p className="text-xs text-[#64748B] mt-1">{a.description}</p>
                  <p className="text-xs text-[#475569] dark:text-slate-300 mt-2 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Due: {formatDateShort(a.dueDate)}
                  </p>

                  {a.submission && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-[#E2E8F0] dark:border-slate-800 text-xs space-y-1">
                      <p className="font-medium inline-flex items-center gap-1.5 text-[#16A34A]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Uploaded: {a.submission.fileName}
                      </p>
                      {a.submission.marks !== null && a.submission.marks !== undefined && (
                        <p className="font-semibold text-[#0F172A] dark:text-white">
                          Score: {a.submission.marks} / {a.maxMarks}
                        </p>
                      )}
                      {a.submission.feedback && (
                        <p className="text-[#64748B]">Faculty feedback: {a.submission.feedback}</p>
                      )}
                    </div>
                  )}
                </div>

                <Button
                  size="sm"
                  variant={a.submission ? "outline" : "primary"}
                  onClick={() => {
                    setSelected(a);
                    setFileName(a.submission?.fileName || "");
                    setNotes(a.submission?.textContent || "");
                  }}
                >
                  <FileUp className="w-3.5 h-3.5" />
                  {a.submission ? "Re-submit" : "Upload Work"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Upload: ${selected?.title || ""}`}>
        <form onSubmit={submit} className="space-y-4">
          <div className="border-2 border-dashed border-[#CBD5E1] dark:border-slate-700 rounded-2xl p-6 text-center bg-slate-50 dark:bg-slate-900/40">
            <UploadCloud className="w-8 h-8 text-[#2563EB] mx-auto mb-2" />
            <p className="text-xs font-medium">Choose a PDF/DOCX file (sandbox stores private metadata)</p>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.zip,.txt"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFileName(f.name);
              }}
              className="mt-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">File Name *</label>
            <Input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="24KE1A0501_Assignment.pdf" required />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Submission Notes (optional)</label>
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes for the faculty evaluator..." />
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Uploading..." : "Confirm Submission"}
          </Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
