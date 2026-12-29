"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  FileUp,
  Mail,
  Phone,
  Printer,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { FULL_DAY_NAMES } from "@/lib/constants";
import { formatDateShort, formatINR } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentPortalPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data?.ward) {
    return (
      <PortalShell>
        <div className="space-y-6">
          <Skeleton className="h-24 w-full" />
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
          </div>
        </div>
      </PortalShell>
    );
  }

  const { ward, kpis, threshold, subjectAttendance, assignments, timetable, upcomingExams, examResults, sgpaHistory, feeItems, payments, hostelLeaves, announcements } = data;
  const days = [1, 2, 3, 4, 5, 6];

  return (
    <PortalShell>
      <div className="space-y-8">
        <PageHeader
          title={`Parent Portal — ${ward.name}`}
          subtitle={`${ward.regNo} · ${ward.program} ${ward.department} · ${ward.semesterCode} (Sec ${ward.section}) · Batch ${ward.batchYear}`}
          action={
            <Button variant="outline" size="sm" onClick={() => window.print()} className="no-print">
              <Printer className="w-3.5 h-3.5" /> Print Ward Report
            </Button>
          }
        />

        {/* Ward Identity Banner */}
        <Card className="p-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#102A56] to-[#1d407d] text-white border-0">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-white/15 border border-white/25 text-lg font-bold flex items-center justify-center">
              {ward.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <p className="text-base font-bold">{ward.name}</p>
              <p className="text-xs text-blue-100">{ward.regNo} · {ward.email} · {ward.phone}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge tone="gold">{ward.admissionStatus}</Badge>
                {ward.isHosteller && <Badge tone="neutral">{ward.hostelBlock} · {ward.roomNo}</Badge>}
                {ward.scholarshipName && <Badge tone="success">{ward.scholarshipName}</Badge>}
              </div>
            </div>
          </div>
          {ward.mentor && (
            <div className="text-xs text-blue-100 space-y-0.5 sm:text-right">
              <p className="font-semibold text-white">Mentor: {ward.mentor.name}</p>
              <p>{ward.mentor.phone}</p>
              <p>{ward.mentor.email}</p>
            </div>
          )}
        </Card>

        {/* KPI Row */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            label="Overall Attendance"
            value={`${kpis.attendance.percentage}%`}
            hint={`${kpis.totalPresent}/${kpis.totalClasses} classes · Min ${threshold}%`}
            tone={kpis.attendance.status === "LOW" ? "danger" : "success"}
            icon={<CheckCircle2 className="w-5 h-5" />}
          />
          <StatCard
            label="Current CGPA"
            value={ward.cgpa.toFixed(2)}
            hint={`${ward.earnedCredits}/${ward.totalCreditsRequired} credits earned`}
            tone="navy"
            icon={<Award className="w-5 h-5" />}
          />
          <StatCard
            label="Pending Assignments"
            value={kpis.pendingAssignments}
            hint={`${assignments.length} total assigned`}
            tone={kpis.pendingAssignments > 0 ? "warning" : "success"}
            icon={<FileUp className="w-5 h-5" />}
          />
          <StatCard
            label="Fee Balance"
            value={formatINR(kpis.outstandingFees)}
            hint={`Paid: ${formatINR(kpis.paidFees)}`}
            tone={kpis.outstandingFees > 0 ? "warning" : "success"}
            icon={<Wallet className="w-5 h-5" />}
          />
        </div>

        {/* Section 1: Attendance */}
        <section id="attendance" className="scroll-mt-20 space-y-5">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Subject-wise Attendance Chart" subtitle={`Red bars are below ${threshold}% threshold`} />
              <div className="p-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectAttendance} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                    <XAxis dataKey="code" tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <Tooltip formatter={(val: any) => [`${val}%`, "Attendance"]} />
                    <ReferenceLine y={threshold} stroke="#DC2626" strokeDasharray="4 4" />
                    <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={42}>
                      {subjectAttendance.map((c: any) => (
                        <Cell key={c.code} fill={c.percentage < threshold ? "#DC2626" : c.percentage < threshold + 10 ? "#D97706" : "#102A56"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader title="Detailed Attendance Breakdown" subtitle="Classes attended vs total conducted" />
              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
                {subjectAttendance.map((c: any) => (
                  <div key={c.code} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#0F172A] dark:text-white">{c.code} — {c.title}</p>
                      <p className="text-[#64748B]">{c.faculty} · {c.present} present, {c.absent} absent</p>
                    </div>
                    <Badge tone={c.percentage < threshold ? "danger" : c.percentage < threshold + 10 ? "warning" : "success"}>
                      {c.percentage}%
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* Section 2: Results & Grades */}
        <section id="results" className="scroll-mt-20 space-y-5">
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5">
              <CardHeader title="SGPA Progression" subtitle="Semester performance trend" />
              <div className="p-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sgpaHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                    <XAxis dataKey="semester" tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis domain={[6, 10]} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="sgpa" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: "#102A56" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader title="Complete Marks & Grade History" subtitle="Updated live when faculty posts exam marks" />
              <div className="p-5">
                <DataTable
                  rows={examResults}
                  exportName={`ward-results-${ward.regNo}.csv`}
                  columns={[
                    { key: "semesterCode", label: "Sem" },
                    { key: "course", label: "Course", csvValue: (r) => `${r.course.code} ${r.course.title}`, render: (r) => <span className="font-semibold">{r.course.code} — {r.course.title}</span> },
                    { key: "internalObtained", label: "Int.", render: (r) => `${r.internalObtained}/${r.internalMax}` },
                    { key: "externalObtained", label: "Ext.", render: (r) => `${r.externalObtained}/${r.externalMax}` },
                    { key: "totalMarks", label: "Total" },
                    { key: "grade", label: "Grade", render: (r) => <Badge tone={r.status === "PASS" ? "success" : "danger"}>{r.grade}</Badge> },
                  ]}
                />
              </div>
            </Card>
          </div>

          {upcomingExams.length > 0 && (
            <Card>
              <CardHeader title="Upcoming Examinations" />
              <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {upcomingExams.map((ex: any) => (
                  <div key={ex.id} className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 text-xs">
                    <div className="flex justify-between mb-1">
                      <span className="font-bold text-[#102A56] dark:text-blue-300">{ex.courseCode}</span>
                      <Badge tone="gold">{formatDateShort(ex.date)}</Badge>
                    </div>
                    <p className="font-medium">{ex.courseTitle}</p>
                    <p className="text-[#64748B] mt-0.5">{ex.examType} · {ex.hall} (Seat {ex.seatNo})</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </section>

        {/* Section 3: Assignments */}
        <section id="assignments" className="scroll-mt-20">
          <Card>
            <CardHeader title="Assignments & Faculty Feedback" subtitle="Submission status, scores & remarks" />
            <div className="p-5">
              <DataTable
                rows={assignments}
                columns={[
                  { key: "courseCode", label: "Course" },
                  { key: "title", label: "Assignment Title" },
                  { key: "dueDate", label: "Due Date", render: (r) => formatDateShort(r.dueDate) },
                  { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "EVALUATED" ? "success" : r.status === "SUBMITTED" ? "blue" : "warning"}>{r.status}</Badge> },
                  { key: "marks", label: "Score", render: (r) => (r.marks != null ? `${r.marks}/${r.maxMarks}` : "—") },
                  { key: "feedback", label: "Faculty Remarks", render: (r) => r.feedback || "—" },
                ]}
              />
            </div>
          </Card>
        </section>

        {/* Section 4: Timetable */}
        <section id="timetable" className="scroll-mt-20">
          <Card>
            <CardHeader title="Ward Weekly Class Timetable" action={<Calendar className="w-4 h-4 text-[#2563EB]" />} />
            <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {days.map((d) => {
                const daySlots = timetable.filter((t: any) => t.dayOfWeek === d).sort((a: any, b: any) => a.startTime.localeCompare(b.startTime));
                return (
                  <div key={d} className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 space-y-2">
                    <p className="text-xs font-bold text-[#102A56] dark:text-blue-300">{FULL_DAY_NAMES[d]}</p>
                    {daySlots.map((s: any) => (
                      <div key={s.id} className="text-[11px] flex justify-between gap-2 py-1 border-b last:border-0 border-[#E2E8F0] dark:border-slate-800">
                        <span className="font-medium truncate">{s.courseCode} · {s.room}</span>
                        <span className="text-[#64748B] shrink-0">{s.startTime}–{s.endTime}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </Card>
        </section>

        {/* Section 5: Fees */}
        <section id="fees" className="scroll-mt-20 grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Fee Ledger" subtitle={`Total ${formatINR(kpis.totalFees)} · Paid ${formatINR(kpis.paidFees)} · Due ${formatINR(kpis.outstandingFees)}`} />
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
              {feeItems.map((f: any) => (
                <div key={f.id} className="py-3.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold">{f.title}</p>
                    <p className="text-[#64748B]">Due {formatDateShort(f.dueDate)} · Paid {formatINR(f.paidAmount)} / {formatINR(f.amount)}</p>
                  </div>
                  <Badge tone={f.status === "PAID" ? "success" : f.status === "PARTIAL" ? "warning" : "danger"}>{f.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Verified Payment Receipts" />
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
              {payments.map((p: any) => (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold">{p.receiptNo}</p>
                    <p className="text-[#64748B]">{p.feeItem.title} · {formatDateShort(p.paidAt)}</p>
                  </div>
                  <span className="font-bold text-[#16A34A]">{formatINR(p.amount)}</span>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Section 6: Hostel & Leave Log */}
        <section id="hostel" className="scroll-mt-20">
          <Card>
            <CardHeader
              title="Hostel Accommodation & Leave Log"
              subtitle={ward.isHosteller ? `${ward.hostelBlock} · Room ${ward.roomNo} · ${ward.messName}` : "Day Scholar"}
              action={<Building2 className="w-4 h-4 text-[#D4A843]" />}
            />
            <div className="p-5 space-y-3">
              {hostelLeaves.length === 0 ? (
                <p className="text-xs text-[#64748B]">No hostel leave applications on record.</p>
              ) : (
                hostelLeaves.map((lv: any) => (
                  <div key={lv.id} className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-sm">{lv.leaveType.replaceAll("_", " ")} → {lv.visitingPlace}</p>
                      <p className="text-[#64748B]">{lv.fromDate} ({lv.fromTime}) to {lv.toDate} ({lv.toTime}) · {lv.reason}</p>
                    </div>
                    <Badge tone={lv.status === "APPROVED" ? "success" : lv.status === "REJECTED" ? "danger" : "warning"}>{lv.status}</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </section>

        {/* Section 7: Mentor & Notices */}
        <section id="mentor" className="scroll-mt-20 grid lg:grid-cols-2 gap-6">
          <Card className="p-5 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300">Faculty Mentor Contact</h3>
            {ward.mentor ? (
              <>
                <p className="text-base font-semibold text-[#0F172A] dark:text-white">{ward.mentor.name}</p>
                <p className="text-[#64748B]">Cabin {ward.mentor.cabin} · {ward.mentor.officeHours}</p>
                <p className="inline-flex items-center gap-1.5 text-[#2563EB]"><Mail className="w-3.5 h-3.5" /> {ward.mentor.email}</p>
                <p className="inline-flex items-center gap-1.5 text-[#475569] dark:text-slate-300 ml-4"><Phone className="w-3.5 h-3.5" /> {ward.mentor.phone}</p>
              </>
            ) : <p className="text-[#64748B]">No mentor assigned.</p>}
          </Card>

          <Card>
            <CardHeader title="College Announcements" />
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
              {announcements.slice(0, 4).map((a: any) => (
                <div key={a.id} className="py-3 text-xs">
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-[#64748B] mt-0.5">{a.content}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </PortalShell>
  );
}
