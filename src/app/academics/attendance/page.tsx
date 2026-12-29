"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Calculator, CheckCircle2, ChevronDown, ChevronRight, FileWarning } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton, StatCard, Textarea } from "@/components/ui";
import { computeAttendanceAdvice } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function AttendancePage() {
  const [data, setData] = useState<any>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [calcCourse, setCalcCourse] = useState<string>("");
  const [futureAttend, setFutureAttend] = useState(5);
  const [futureMiss, setFutureMiss] = useState(0);
  const [discOpen, setDiscOpen] = useState(false);
  const [discCourse, setDiscCourse] = useState("");
  const [discDate, setDiscDate] = useState(new Date().toISOString().slice(0, 10));
  const [discReason, setDiscReason] = useState("");

  const load = () =>
    fetch("/api/academics", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.attendance?.length && !calcCourse) {
          setCalcCourse(d.attendance[0].courseId);
          setDiscCourse(d.attendance[0].courseId);
        }
      });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitDiscrepancy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "discrepancy", courseId: discCourse, date: discDate, reason: discReason }),
    });
    if (res.ok) {
      toast.success("Attendance discrepancy request submitted.");
      setDiscOpen(false);
      setDiscReason("");
      load();
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to submit request.");
    }
  };

  if (!data) {
    return (
      <PortalShell>
        <div className="space-y-4">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-40 w-full" />
        </div>
      </PortalShell>
    );
  }

  const threshold = data.threshold ?? 75;
  const list = data.attendance ?? [];
  const totalConducted = list.reduce((s: number, c: any) => s + c.conducted, 0);
  const totalAttended = list.reduce((s: number, c: any) => s + c.attended, 0);
  const overall = computeAttendanceAdvice(totalAttended, totalConducted, threshold);
  const activeCalc = list.find((c: any) => c.courseId === calcCourse) || list[0];
  const predicted = activeCalc
    ? computeAttendanceAdvice(
        activeCalc.attended + Number(futureAttend),
        activeCalc.conducted + Number(futureAttend) + Number(futureMiss),
        threshold
      )
    : null;

  return (
    <PortalShell>
      <PageHeader
        title="Class Attendance"
        subtitle={`Real-time subject-wise attendance tracking · Minimum policy threshold: ${threshold}%`}
        action={
          <Button variant="outline" size="sm" onClick={() => setDiscOpen(true)}>
            <FileWarning className="w-4 h-4" />
            Report Discrepancy
          </Button>
        }
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Overall Attendance"
          value={`${overall.percentage}%`}
          hint={`${totalAttended} attended / ${totalConducted} conducted`}
          tone={overall.status === "LOW" ? "danger" : overall.status === "WATCH" ? "warning" : "success"}
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          label="Required Threshold"
          value={`${threshold}%`}
          hint="Configured by CampusLedger Admin"
          tone="navy"
          icon={<AlertTriangle className="w-5 h-5" />}
        />
        <StatCard
          label="Courses Below Threshold"
          value={list.filter((c: any) => c.percentage < threshold).length}
          hint="Require immediate attention"
          tone={list.some((c: any) => c.percentage < threshold) ? "danger" : "success"}
          icon={<Calculator className="w-5 h-5" />}
        />
      </div>

      {/* Smart Attendance Calculator */}
      {activeCalc && (
        <Card className="mb-6">
          <CardHeader
            title="Smart Attendance Calculator"
            subtitle="Simulate upcoming classes to stay safely above the required threshold"
          />
          <div className="p-5 grid md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium mb-1">Subject</label>
              <Select value={calcCourse} onChange={(e) => setCalcCourse(e.target.value)}>
                {list.map((c: any) => (
                  <option key={c.courseId} value={c.courseId}>
                    {c.code} ({c.percentage}%)
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Attend Next (classes)</label>
              <Input type="number" min={0} max={50} value={futureAttend} onChange={(e) => setFutureAttend(Number(e.target.value))} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Miss Next (classes)</label>
              <Input type="number" min={0} max={50} value={futureMiss} onChange={(e) => setFutureMiss(Number(e.target.value))} />
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800">
              <p className="text-[11px] text-[#64748B]">Predicted Attendance</p>
              <p className={`text-xl font-bold ${predicted && predicted.percentage < threshold ? "text-[#DC2626]" : "text-[#16A34A]"}`}>
                {predicted?.percentage ?? 0}%
              </p>
              <p className="text-[11px] text-[#64748B]">
                {activeCalc.classesNeeded > 0
                  ? `Currently need ${activeCalc.classesNeeded} class(es)`
                  : `Can miss up to ${activeCalc.canMiss} class(es)`}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Subject-wise Breakdown with Expandable Date History */}
      <Card>
        <CardHeader title="Subject-wise Attendance" subtitle="Click any course row to inspect date-wise attendance history" />
        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {list.map((c: any) => {
            const isOpen = expanded === c.courseId;
            return (
              <div key={c.courseId}>
                <button
                  onClick={() => setExpanded(isOpen ? null : c.courseId)}
                  className="w-full px-5 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? <ChevronDown className="w-4 h-4 text-[#64748B]" /> : <ChevronRight className="w-4 h-4 text-[#64748B]" />}
                    <span className="w-1.5 h-9 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                        {c.code} — {c.title}
                      </p>
                      <p className="text-xs text-[#64748B]">{c.faculty} · {c.attended} attended · {c.absent} absent · {c.conducted} total</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 ml-auto">
                    <div className="w-28 hidden sm:block">
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${c.percentage < threshold ? "bg-[#DC2626]" : c.percentage < threshold + 10 ? "bg-[#D97706]" : "bg-[#16A34A]"}`}
                          style={{ width: `${Math.min(100, c.percentage)}%` }}
                        />
                      </div>
                    </div>
                    <Badge tone={c.status === "LOW" ? "danger" : c.status === "WATCH" ? "warning" : "success"}>
                      {c.percentage}%
                    </Badge>
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 bg-slate-50/60 dark:bg-slate-900/40">
                    <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                      {c.history.map((h: any) => (
                        <div
                          key={h.id}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border ${
                            h.status === "PRESENT"
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300"
                              : h.status === "OD" || h.status === "MEDICAL"
                              ? "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-900 dark:text-blue-300"
                              : "bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300"
                          }`}
                        >
                          {h.date} · {h.status}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Discrepancy History */}
      {data.discrepancies?.length > 0 && (
        <Card className="mt-6">
          <CardHeader title="Attendance Discrepancy Requests" />
          <div className="p-4 space-y-2">
            {data.discrepancies.map((d: any) => (
              <div key={d.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 text-xs">
                <div>
                  <p className="font-semibold">{d.course.code} · {d.date}</p>
                  <p className="text-[#64748B]">{d.reason}</p>
                </div>
                <Badge tone={d.status === "APPROVED" ? "success" : d.status === "REJECTED" ? "danger" : "warning"}>{d.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Modal open={discOpen} onClose={() => setDiscOpen(false)} title="Report Attendance Discrepancy">
        <form onSubmit={submitDiscrepancy} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Course</label>
            <Select value={discCourse} onChange={(e) => setDiscCourse(e.target.value)}>
              {list.map((c: any) => (
                <option key={c.courseId} value={c.courseId}>{c.code} — {c.title}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Class Date</label>
            <Input type="date" value={discDate} onChange={(e) => setDiscDate(e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Reason / OD Reference</label>
            <Textarea rows={3} value={discReason} onChange={(e) => setDiscReason(e.target.value)} placeholder="Explain the discrepancy or cite your OD approval..." required />
          </div>
          <Button type="submit" className="w-full">Submit Request</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
