"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FileUp,
  Megaphone,
  Users,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useApp } from "@/components/AppContext";
import { Badge, Card, CardHeader, Skeleton, StatCard } from "@/components/ui";
import { formatTimeAgo } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyDashboardPage() {
  const { user } = useApp();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/faculty", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data?.kpis) {
    return (
      <PortalShell>
        <div className="space-y-6">
          <Skeleton className="h-14 w-72" />
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
          </div>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell>
      <div className="space-y-7">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            {user?.loginId} · Faculty Workspace · Manage attendance, assignments, materials & exam marks
          </p>
        </div>

        {/* KPI Row */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard label="Assigned Courses" value={data.kpis.totalCourses} hint="Active SEM-V courses" tone="navy" icon={<BookOpen className="w-5 h-5" />} />
          <StatCard label="Total Students" value={data.kpis.totalStudents} hint="Enrolled across classes" tone="blue" icon={<Users className="w-5 h-5" />} />
          <StatCard
            label="Submissions to Grade"
            value={data.kpis.pendingSubmissions}
            hint="Needs evaluation"
            tone={data.kpis.pendingSubmissions > 0 ? "warning" : "success"}
            icon={<FileUp className="w-5 h-5" />}
            action={<Link href="/faculty/assignments" className="font-semibold text-[#2563EB] hover:underline">Grade</Link>}
          />
          <StatCard
            label="Pending Approvals"
            value={data.kpis.pendingApprovals}
            hint="Leaves & discrepancies"
            tone={data.kpis.pendingApprovals > 0 ? "warning" : "success"}
            icon={<ClipboardCheck className="w-5 h-5" />}
            action={<Link href="/faculty/notices" className="font-semibold text-[#2563EB] hover:underline">Review</Link>}
          />
        </div>

        {/* Main 2-column grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <CardHeader
              title="Today's Teaching Schedule"
              subtitle="Click any class to mark attendance quickly"
              action={<Link href="/faculty/attendance" className="text-xs font-medium text-[#2563EB] hover:underline inline-flex items-center gap-1">Mark Attendance <ArrowRight className="w-3.5 h-3.5" /></Link>}
            />
            <div className="p-5 space-y-3">
              {(data.todaysClasses || []).slice(0, 5).map((cls: any) => (
                <Link
                  key={cls.id}
                  href={`/faculty/attendance?courseId=${cls.courseId}`}
                  className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-1 h-10 rounded-full shrink-0" style={{ backgroundColor: cls.color }} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#102A56] dark:text-blue-300">{cls.courseCode} · Room {cls.room}</p>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate">{cls.courseTitle}</p>
                      <p className="text-xs text-[#64748B]">{cls.studentCount} students · {cls.type}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                      {cls.startTime}–{cls.endTime}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader title="Faculty Actions" subtitle="Manage your classes in one click" />
            <div className="p-5 grid grid-cols-2 gap-3">
              {[
                { label: "Mark Attendance", href: "/faculty/attendance", icon: CheckCircle2 },
                { label: "Add Assignment", href: "/faculty/assignments", icon: FileUp },
                { label: "Upload Material", href: "/faculty/materials", icon: BookOpen },
                { label: "Enter Exam Marks", href: "/faculty/marks", icon: FileSpreadsheet },
                { label: "My Students", href: "/faculty/students", icon: Users },
                { label: "Post Notice", href: "/faculty/notices", icon: Megaphone },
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

        {/* Lower row: Student alerts & Recent announcements */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Students Needing Attention" subtitle={`Below ${data.threshold}% attendance threshold`} />
            <div className="p-5 space-y-2.5">
              {(data.students || []).filter((s: any) => s.attendancePct < data.threshold).length === 0 ? (
                <p className="text-xs text-[#64748B] py-4">All students are above the threshold.</p>
              ) : (
                data.students
                  .filter((s: any) => s.attendancePct < data.threshold)
                  .map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between p-3.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20">
                      <div>
                        <p className="text-sm font-semibold">{s.name}</p>
                        <p className="text-xs text-[#64748B]">{s.regNo} · {s.department}</p>
                      </div>
                      <Badge tone="danger">{s.attendancePct}%</Badge>
                    </div>
                  ))
              )}
              {(data.students || []).slice(0, 3).map((s: any) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                  <div>
                    <p className="text-xs font-semibold">{s.name} ({s.regNo})</p>
                    <p className="text-[11px] text-[#64748B]">CGPA {s.cgpa.toFixed(2)} · {s.present}/{s.total} classes</p>
                  </div>
                  <Badge tone={s.attendancePct < data.threshold ? "danger" : "success"}>{s.attendancePct}%</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent Campus Notices" action={<Link href="/faculty/notices" className="text-xs font-medium text-[#2563EB] hover:underline">Manage</Link>} />
            <div className="p-5 space-y-3">
              {(data.announcements || []).slice(0, 4).map((a: any) => (
                <div key={a.id} className="pb-3 border-b last:border-0 last:pb-0 border-[#E2E8F0] dark:border-slate-800">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold">{a.title}</p>
                    <span className="text-[10px] text-[#94A3B8] shrink-0">{formatTimeAgo(a.publishedAt)}</span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{a.content}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
