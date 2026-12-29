"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Phone, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { formatINR } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentPortalPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const s = data.student;
  const k = data.kpis;

  return (
    <PortalShell>
      <PageHeader
        title="Parent / Guardian Portal"
        subtitle={s ? `Monitoring linked ward: ${s.name} (${s.regNo}) · ${s.department}` : "No ward linked to this account"}
      />

      {s && k && (
        <>
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <StatCard label="Ward Attendance" value={`${k.attendance.percentage}%`} hint={`Min policy: ${k.threshold}%`} tone={k.attendance.status === "LOW" ? "danger" : "success"} icon={<CheckCircle2 className="w-5 h-5" />} />
            <StatCard label="Current CGPA" value={s.cgpa.toFixed(2)} hint={`${s.earnedCredits}/${s.totalCreditsRequired} credits`} tone="navy" icon={<Award className="w-5 h-5" />} />
            <StatCard label="Outstanding Fees" value={formatINR(k.outstandingFee)} hint={`Paid: ${formatINR(k.paidFee)}`} tone={k.outstandingFee > 0 ? "warning" : "success"} icon={<Wallet className="w-5 h-5" />} />
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader title="Subject-wise Attendance Summary" />
              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
                {data.courseAttendance.map((c: any) => (
                  <div key={c.code} className="py-3 flex justify-between items-center text-xs">
                    <span className="font-semibold">{c.code} — {c.title}</span>
                    <Badge tone={c.percentage < k.threshold ? "danger" : "success"}>{c.percentage}%</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300">Faculty Mentor Contact</h3>
                {s.mentor ? (
                  <div className="mt-2 text-xs space-y-1">
                    <p className="font-semibold">{s.mentor.name}</p>
                    <p className="text-[#64748B]">{s.mentor.email} · Cabin {s.mentor.cabin}</p>
                    <p className="inline-flex items-center gap-1 text-[#2563EB]"><Phone className="w-3 h-3" /> {s.mentor.phone}</p>
                  </div>
                ) : <p className="text-xs text-[#64748B]">Not assigned</p>}
              </div>
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800">
                <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300 mb-2">Recent Announcements</h3>
                <div className="space-y-2">
                  {(data.announcements || []).slice(0, 3).map((a: any) => (
                    <div key={a.id} className="text-xs">
                      <p className="font-semibold">{a.title}</p>
                      <p className="text-[#64748B]">{a.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </>
      )}
    </PortalShell>
  );
}
