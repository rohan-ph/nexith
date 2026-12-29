"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  FileUp,
  Printer,
  Users,
  Wallet,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, PageHeader, Skeleton, StatCard } from "@/components/ui";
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

  const { ward, kpis, threshold, subjectAttendance, announcements, hostelLeaves } = data;
  const lowCourses = subjectAttendance.filter((c: any) => c.percentage < threshold);

  return (
    <PortalShell>
      <div className="space-y-7">
        <PageHeader
          title={`Welcome — Parent of ${ward.name}`}
          subtitle={`${ward.regNo} · ${ward.program} ${ward.department} · ${ward.semesterCode} (Sec ${ward.section})`}
          action={
            <Button variant="outline" size="sm" onClick={() => window.print()} className="no-print">
              <Printer className="w-3.5 h-3.5" /> Print Summary
            </Button>
          }
        />

        {/* Ward Identity Card */}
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
              </div>
            </div>
          </div>
          {ward.mentor && (
            <Link href="/parent/mentor" className="text-xs text-blue-100 hover:text-white space-y-0.5 sm:text-right">
              <p className="font-semibold text-white">Mentor: {ward.mentor.name}</p>
              <p>{ward.mentor.phone}</p>
              <p className="underline text-[#D4A843]">View Contact →</p>
            </Link>
          )}
        </Card>

        {/* 4 KPI Cards */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            label="Overall Attendance"
            value={`${kpis.attendance.percentage}%`}
            hint={`${kpis.totalPresent}/${kpis.totalClasses} classes`}
            tone={kpis.attendance.status === "LOW" ? "danger" : "success"}
            icon={<CheckCircle2 className="w-5 h-5" />}
            action={<Link href="/parent/attendance" className="font-semibold text-[#2563EB] hover:underline">Open</Link>}
          />
          <StatCard
            label="Current CGPA"
            value={ward.cgpa.toFixed(2)}
            hint={`${ward.earnedCredits}/${ward.totalCreditsRequired} credits`}
            tone="navy"
            icon={<Award className="w-5 h-5" />}
            action={<Link href="/parent/results" className="font-semibold text-[#2563EB] hover:underline">Results</Link>}
          />
          <StatCard
            label="Pending Assignments"
            value={kpis.pendingAssignments}
            hint="Coursework tracker"
            tone={kpis.pendingAssignments > 0 ? "warning" : "success"}
            icon={<FileUp className="w-5 h-5" />}
            action={<Link href="/parent/assignments" className="font-semibold text-[#2563EB] hover:underline">View</Link>}
          />
          <StatCard
            label="Fee Balance"
            value={formatINR(kpis.outstandingFees)}
            hint={`Paid: ${formatINR(kpis.paidFees)}`}
            tone={kpis.outstandingFees > 0 ? "warning" : "success"}
            icon={<Wallet className="w-5 h-5" />}
            action={<Link href="/parent/fees" className="font-semibold text-[#2563EB] hover:underline">Details</Link>}
          />
        </div>

        {/* Dedicated Quick Navigation Grid */}
        <Card>
          <CardHeader title="Ward Information Pages" subtitle="Open any section to inspect complete details" />
          <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Attendance Report", desc: "Charts & subject history", href: "/parent/attendance", icon: CheckCircle2 },
              { label: "Results & Grades", desc: "SGPA trend & exam marks", href: "/parent/results", icon: Award },
              { label: "Assignments", desc: "Status, marks & feedback", href: "/parent/assignments", icon: FileUp },
              { label: "Class Timetable", desc: "Weekly Mon–Sat schedule", href: "/parent/timetable", icon: Calendar },
              { label: "Fees & Payments", desc: "Ledger & paid receipts", href: "/parent/fees", icon: Wallet },
              { label: "Hostel & Leave Log", desc: "Room info & gate passes", href: "/parent/hostel", icon: Building2 },
              { label: "Mentor & Notices", desc: "Contacts & announcements", href: "/parent/mentor", icon: Users },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="h-9 w-9 rounded-lg bg-[#102A56]/8 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center mb-2.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{item.label}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{item.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#94A3B8] shrink-0 mt-1" />
                </Link>
              );
            })}
          </div>
        </Card>

        {/* Highlights Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader
              title="Attendance & Leave Alerts"
              action={<Link href="/parent/attendance" className="text-xs font-medium text-[#2563EB] hover:underline">Full Report</Link>}
            />
            <div className="p-5 space-y-2.5 text-xs">
              {lowCourses.length === 0 ? (
                <p className="text-[#16A34A] font-medium">All subjects meet the minimum {threshold}% attendance requirement.</p>
              ) : (
                lowCourses.map((c: any) => (
                  <div key={c.code} className="p-3 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 flex justify-between items-center">
                    <span><strong>{c.code} — {c.title}</strong> ({c.present}/{c.total} classes)</span>
                    <Badge tone="danger">{c.percentage}%</Badge>
                  </div>
                ))
              )}
              {hostelLeaves[0] && (
                <Link href="/parent/hostel" className="p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-900">
                  <span>Latest Leave: <strong>{hostelLeaves[0].visitingPlace}</strong> ({formatDateShort(hostelLeaves[0].fromDate)})</span>
                  <Badge tone={hostelLeaves[0].status === "APPROVED" ? "success" : "warning"}>{hostelLeaves[0].status}</Badge>
                </Link>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Recent College Notices"
              action={<Link href="/parent/mentor" className="text-xs font-medium text-[#2563EB] hover:underline">All Notices</Link>}
            />
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
              {announcements.slice(0, 3).map((a: any) => (
                <div key={a.id} className="py-3 text-xs">
                  <p className="font-semibold text-[#0F172A] dark:text-white">{a.title}</p>
                  <p className="text-[#64748B] mt-0.5 line-clamp-2">{a.content}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
