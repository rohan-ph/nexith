"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, PageHeader, Skeleton, StatCard } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentAttendancePage() {
  const [data, setData] = useState<any>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data?.ward) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const { ward, kpis, threshold, subjectAttendance } = data;

  return (
    <PortalShell>
      <PageHeader
        title="Attendance Report"
        subtitle={`${ward.name} (${ward.regNo}) · Minimum policy threshold: ${threshold}%`}
      />

      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        <StatCard label="Overall Attendance" value={`${kpis.attendance.percentage}%`} hint={`${kpis.totalPresent}/${kpis.totalClasses} classes`} tone={kpis.attendance.status === "LOW" ? "danger" : "success"} icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Required Threshold" value={`${threshold}%`} hint="CampusLedger policy minimum" tone="navy" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Low Attendance Subjects" value={subjectAttendance.filter((c: any) => c.percentage < threshold).length} hint="Below minimum" tone={subjectAttendance.some((c: any) => c.percentage < threshold) ? "danger" : "success"} icon={<CheckCircle2 className="w-5 h-5" />} />
      </div>

      <Card className="mb-6">
        <CardHeader title="Subject-wise Attendance Chart" subtitle="Red bars indicate subjects below minimum requirement" />
        <div className="p-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectAttendance} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
              <XAxis dataKey="code" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip formatter={(val: any) => [`${val}%`, "Attendance"]} />
              <ReferenceLine y={threshold} stroke="#DC2626" strokeDasharray="4 4" />
              <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {subjectAttendance.map((c: any) => (
                  <Cell key={c.code} fill={c.percentage < threshold ? "#DC2626" : c.percentage < threshold + 10 ? "#D97706" : "#102A56"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader title="Subject Breakdown" subtitle="Click a subject to view recent attendance dates" />
        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {subjectAttendance.map((c: any) => {
            const isOpen = expanded === c.code;
            return (
              <div key={c.code}>
                <button onClick={() => setExpanded(isOpen ? null : c.code)} className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-left cursor-pointer">
                  <div className="flex items-center gap-3">
                    {isOpen ? <ChevronDown className="w-4 h-4 text-[#64748B]" /> : <ChevronRight className="w-4 h-4 text-[#64748B]" />}
                    <div>
                      <p className="text-sm font-semibold">{c.code} — {c.title}</p>
                      <p className="text-xs text-[#64748B]">{c.faculty} · {c.present} present · {c.absent} absent · {c.total} total</p>
                    </div>
                  </div>
                  <Badge tone={c.percentage < threshold ? "danger" : c.percentage < threshold + 10 ? "warning" : "success"}>{c.percentage}%</Badge>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 flex flex-wrap gap-1.5">
                    {c.recent.map((r: any, i: number) => (
                      <span key={i} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${r.status === "PRESENT" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : r.status === "OD" ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-red-50 border-red-200 text-red-700"}`}>
                        {r.date} · {r.status}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </PortalShell>
  );
}
