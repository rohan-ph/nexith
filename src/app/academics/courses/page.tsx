"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Download, FileText, PlayCircle } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, PageHeader, Skeleton } from "@/components/ui";
import { toast } from "sonner";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function CoursesPage() {
  const [data, setData] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    fetch("/api/academics", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.courses?.length) setSelectedId(d.courses[0].id);
      });
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const courses: any[] = data.courses || [];
  const active = courses.find((c) => c.id === selectedId) || courses[0];

  return (
    <PortalShell>
      <PageHeader
        title="Consolidated Course Page"
        subtitle="Syllabus, course outcomes, lecture notes, slides, video links, and question papers"
      />

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {courses.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                active?.id === c.id
                  ? "border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30"
                  : "border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#102A56] dark:text-blue-300">{c.code}</span>
                <Badge>{c.credits} cr</Badge>
              </div>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-1">{c.title}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">{c.faculty} · Room {c.room}</p>
            </button>
          ))}
        </div>

        {active && (
          <div className="lg:col-span-8 space-y-5">
            <Card>
              <CardHeader
                title={`${active.code} — ${active.title}`}
                subtitle={`${active.faculty} · Regulation ${active.regulation} · L-T-P: ${active.lecture}-${active.tutorial}-${active.practical}`}
                action={<Badge tone="gold">Slot {active.slotCode}</Badge>}
              />
              <div className="p-5 grid md:grid-cols-2 gap-5">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">Syllabus Modules</h4>
                  <ul className="space-y-2 text-xs text-[#0F172A] dark:text-slate-200">
                    {active.syllabus.map((u: string, i: number) => (
                      <li key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-[#E2E8F0] dark:border-slate-800">
                        {u}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">Course Outcomes</h4>
                  <ul className="space-y-2 text-xs text-[#0F172A] dark:text-slate-200">
                    {active.outcomes.map((o: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50">
                        <BookOpen className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Learning Materials & Question Bank" subtitle={`${active.materials.length} uploaded resources`} />
              <div className="p-4 space-y-2">
                {active.materials.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#64748B]">No materials uploaded for this course yet.</p>
                ) : (
                  active.materials.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-[#102A56]/6 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center shrink-0">
                          {m.type === "VIDEO" ? <PlayCircle className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">{m.title}</p>
                          <p className="text-[11px] text-[#64748B]">{m.unit} · {m.type} · {m.uploadedBy}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => toast.success(`Demo download started: ${m.fileName}`)}>
                        <Download className="w-3.5 h-3.5" />
                        Get
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
