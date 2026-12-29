"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  Sparkles,
  Upload,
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
import { Badge, Button, Card, CardHeader, Skeleton, StatCard, Tabs } from "@/components/ui";
import { formatDateShort, formatINR, formatTimeAgo } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function StudentDashboard() {
  const { lang } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedTab, setFeedTab] = useState("notices");

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading || !data?.student) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-72" />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <Skeleton className="h-72 lg:col-span-7" />
          <Skeleton className="h-72 lg:col-span-5" />
        </div>
      </div>
    );
  }

  const {
    student,
    kpis,
    todaysClasses,
    courseAttendance,
    performanceChart,
    pendingAssignments,
    upcomingExams,
    announcements,
    messages,
  } = data;

  const nowHHMM = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
  const greeting =
    new Date().getHours() < 12
      ? t(lang, "goodMorning")
      : new Date().getHours() < 17
      ? t(lang, "goodAfternoon")
      : t(lang, "goodEvening");

  return (
    <div className="space-y-7">
      {/* Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {greeting}, {student.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            {student.regNo} · {student.departmentCode} · {student.semesterCode} (Sec {student.section})
          </p>
        </div>
        <Link href="/assistant">
          <Button variant="gold" size="sm">
            <Sparkles className="w-4 h-4" />
            Ask AI Assistant
          </Button>
        </Link>
      </div>

      {/* Row 1: 4 Clean KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label={t(lang, "overallAttendance")}
          value={`${kpis.attendance.percentage}%`}
          tone={kpis.attendance.status === "LOW" ? "danger" : kpis.attendance.status === "WATCH" ? "warning" : "success"}
          icon={<CheckCircle2 className="w-5 h-5" />}
          hint={`${kpis.totalPresent}/${kpis.totalClasses} classes`}
          action={<Link href="/academics/attendance" className="font-semibold text-[#2563EB] hover:underline">View</Link>}
        />
        <StatCard
          label={t(lang, "currentCgpa")}
          value={kpis.cgpa.toFixed(2)}
          tone="navy"
          icon={<Award className="w-5 h-5" />}
          hint={`${student.earnedCredits}/${student.totalCreditsRequired} credits`}
          action={<Link href="/examinations" className="font-semibold text-[#2563EB] hover:underline">Results</Link>}
        />
        <StatCard
          label={t(lang, "pendingAssignments")}
          value={kpis.pendingAssignmentsCount}
          tone={kpis.pendingAssignmentsCount > 0 ? "warning" : "success"}
          icon={<Upload className="w-5 h-5" />}
          hint={kpis.nearestDeadline ? `Due ${formatDateShort(kpis.nearestDeadline)}` : "All done"}
          action={<Link href="/academics/assignments" className="font-semibold text-[#2563EB] hover:underline">Open</Link>}
        />
        <StatCard
          label={t(lang, "outstandingFees")}
          value={formatINR(kpis.outstandingFee)}
          tone={kpis.outstandingFee > 0 ? "blue" : "success"}
          icon={<Wallet className="w-5 h-5" />}
          hint={kpis.nextFeeDueDate ? `Due ${formatDateShort(kpis.nextFeeDueDate)}` : "No dues"}
          action={
            kpis.outstandingFee > 0 ? (
              <Link href="/finance" className="font-semibold text-[#2563EB] hover:underline">Pay</Link>
            ) : (
              <Badge tone="success">Paid</Badge>
            )
          }
        />
      </div>

      {/* Row 2: Today's Timetable + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader
            title={t(lang, "todaysTimetable")}
            subtitle={data.isSundayFallback ? "Monday schedule preview" : "Your classes for today"}
            action={
              <Link href="/academics/timetable" className="text-xs font-medium text-[#2563EB] hover:underline inline-flex items-center gap-1">
                Full Schedule <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <div className="p-5 space-y-3">
            {todaysClasses.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#64748B]">No classes scheduled today.</p>
            ) : (
              todaysClasses.map((cls: any, i: number) => {
                const status =
                  cls.endTime < nowHHMM
                    ? "Completed"
                    : cls.startTime <= nowHHMM && cls.endTime >= nowHHMM
                    ? "Now"
                    : "Upcoming";
                const isNext =
                  status === "Now" ||
                  (status === "Upcoming" && todaysClasses.slice(0, i).every((p: any) => p.endTime < nowHHMM));
                return (
                  <div
                    key={cls.id}
                    className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition ${
                      isNext
                        ? "border-[#2563EB] bg-blue-50/40 dark:bg-blue-950/30"
                        : "border-[#E2E8F0] dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-1 h-10 rounded-full shrink-0" style={{ backgroundColor: cls.color }} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#102A56] dark:text-blue-300">{cls.courseCode}</span>
                          {isNext && <Badge tone="blue">{status === "Now" ? "Ongoing" : "Next Class"}</Badge>}
                        </div>
                        <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate">{cls.courseTitle}</p>
                        <p className="text-xs text-[#64748B]">{cls.faculty} · Room {cls.room}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                        {cls.startTime}–{cls.endTime}
                      </p>
                      <p className={`text-[11px] mt-0.5 ${status === "Completed" ? "text-[#16A34A]" : "text-[#64748B]"}`}>
                        {status}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader title={t(lang, "quickActions")} subtitle="Jump straight to common tasks" />
          <div className="p-5 grid grid-cols-2 gap-3">
            {[
              { label: "Attendance Calc", href: "/academics/attendance", icon: CheckCircle2 },
              { label: "Assignments", href: "/academics/assignments", icon: Upload },
              { label: "Exam Results", href: "/examinations", icon: FileText },
              { label: "Pay Fees", href: "/finance", icon: CreditCard },
              { label: "Hostel Leave", href: "/hostel", icon: CalendarDays },
              { label: "Certificates", href: "/services", icon: ClipboardList },
            ].map((qa) => {
              const Icon = qa.icon;
              return (
                <Link
                  key={qa.label}
                  href={qa.href}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition"
                >
                  <div className="h-9 w-9 rounded-lg bg-[#102A56]/6 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-slate-100 leading-tight">{qa.label}</span>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Row 3: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Subject-wise Attendance" subtitle={`Minimum required: ${kpis.threshold}%`} />
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseAttendance} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                <XAxis dataKey="code" tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip formatter={(val: any) => [`${val}%`, "Attendance"]} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <ReferenceLine y={kpis.threshold} stroke="#DC2626" strokeDasharray="4 4" />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {courseAttendance.map((entry: any) => (
                    <Cell
                      key={entry.code}
                      fill={entry.percentage < kpis.threshold ? "#DC2626" : entry.percentage < kpis.threshold + 10 ? "#D97706" : "#102A56"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Academic Performance" subtitle="Semester-wise SGPA trend" />
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceChart} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                <XAxis dataKey="semester" tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis domain={[6, 10]} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="sgpa" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: "#102A56" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 4: Deadlines & Notices (Tabbed cleanly) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Upcoming Deadlines"
            subtitle="Assignments & next scheduled exam"
            action={<Link href="/academics/assignments" className="text-xs font-medium text-[#2563EB] hover:underline">All</Link>}
          />
          <div className="p-5 space-y-3">
            {pendingAssignments.slice(0, 3).map((a: any) => (
              <div key={a.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">{a.title}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">{a.courseCode} · Due {formatDateShort(a.dueDate)}</p>
                </div>
                <Badge tone="warning">Pending</Badge>
              </div>
            ))}
            {upcomingExams[0] && (
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#102A56]/[0.04] dark:bg-blue-950/30 border border-[#102A56]/10">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">Next Exam</p>
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate mt-0.5">
                    {upcomingExams[0].course.code} — {upcomingExams[0].course.title}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{upcomingExams[0].hall} · Seat {upcomingExams[0].seatNo}</p>
                </div>
                <Badge tone="gold">{formatDateShort(upcomingExams[0].date)}</Badge>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Updates"
            action={
              <Tabs
                active={feedTab}
                onChange={setFeedTab}
                tabs={[
                  { id: "notices", label: "Notices", count: Math.min(4, announcements.length) },
                  { id: "mentor", label: "Mentor", count: messages.length },
                ]}
              />
            }
          />
          <div className="p-5 space-y-3">
            {feedTab === "notices"
              ? announcements.slice(0, 4).map((a: any) => (
                  <div key={a.id} className="pb-3 border-b last:border-0 last:pb-0 border-[#E2E8F0] dark:border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#0F172A] dark:text-white">{a.title}</p>
                      <span className="text-[10px] text-[#94A3B8] shrink-0">{formatTimeAgo(a.publishedAt)}</span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{a.content}</p>
                  </div>
                ))
              : messages.slice(0, 3).map((m: any) => (
                  <div key={m.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-white">{m.subject}</p>
                    <p className="text-xs text-[#64748B] mt-1">{m.body}</p>
                    <p className="text-[10px] text-[#94A3B8] mt-1.5">{m.fromUser.name}</p>
                  </div>
                ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
