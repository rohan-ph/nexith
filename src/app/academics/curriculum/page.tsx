"use client";

import React, { useEffect, useState } from "react";
import { Award, Printer } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, PageHeader, Skeleton, StatCard } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function CurriculumPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/academics", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const student = data.student;
  const catalog: any[] = data.allCatalog || [];
  const buckets = [
    { name: "Programme Core", required: 78, earned: 54 },
    { name: "Programme Electives", required: 24, earned: 12 },
    { name: "University Core & Labs", required: 34, earned: 22 },
    { name: "Open Electives & Minor", required: 12, earned: 6 },
    { name: "Projects & Internships", required: 12, earned: 4 },
  ];

  return (
    <PortalShell>
      <PageHeader
        title="Curriculum & Academic Regulations"
        subtitle={`Regulation ${data.settings?.regulation || "R23"} · Minor / Honours track & graduation credit tracker`}
        action={
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" />
            Download PDF
          </Button>
        }
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Credits Earned" value={`${student?.earnedCredits ?? 0} / ${student?.totalCreditsRequired ?? 160}`} hint="On track for graduation" tone="navy" icon={<Award className="w-5 h-5" />} />
        <StatCard label="Active Regulation" value={data.settings?.regulation || "R23"} hint="Configurable by CampusLedger Admin" tone="blue" icon={<Award className="w-5 h-5" />} />
        <StatCard label="Minor / Honours Track" value={student?.minorTrack ? "Enrolled" : "Eligible"} hint={student?.minorTrack || "Open to CGPA ≥ 7.5"} tone="gold" icon={<Award className="w-5 h-5" />} />
      </div>

      <Card className="mb-6">
        <CardHeader title="Credit Distribution Buckets" subtitle="Graduation requirement progress by category" />
        <div className="p-5 space-y-4">
          {buckets.map((b) => {
            const pct = Math.round((b.earned / b.required) * 100);
            return (
              <div key={b.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#0F172A] dark:text-white">{b.name}</span>
                  <span className="text-[#64748B]">{b.earned} / {b.required} credits ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-[#102A56] dark:bg-[#2563EB] rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardHeader title="Course Catalog" subtitle="Searchable department & elective offerings" />
        <div className="p-5">
          <DataTable
            rows={catalog}
            exportName="campusledger-curriculum.csv"
            columns={[
              { key: "code", label: "Code" },
              { key: "title", label: "Course Title" },
              { key: "department", label: "Dept", csvValue: (r) => r.department?.code || "", render: (r) => r.department?.code },
              { key: "semester", label: "Sem" },
              { key: "credits", label: "Credits" },
              { key: "category", label: "Category", render: (r) => <Badge tone={r.category === "Core" ? "blue" : "gold"}>{r.category}</Badge> },
              { key: "slotCode", label: "Slot" },
            ]}
          />
        </div>
      </Card>
    </PortalShell>
  );
}
