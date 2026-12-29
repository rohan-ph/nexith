"use client";

import React, { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, DataTable, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentResultsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data?.ward) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const { ward, examResults, sgpaHistory, upcomingExams } = data;

  return (
    <PortalShell>
      <PageHeader title="Results & Grades" subtitle={`${ward.name} (${ward.regNo}) · Complete academic performance history`} />

      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        <StatCard label="Current CGPA" value={ward.cgpa.toFixed(2)} hint="Cumulative GPA" tone="navy" icon={<Award className="w-5 h-5" />} />
        <StatCard label="Credits Earned" value={`${ward.earnedCredits} / ${ward.totalCreditsRequired}`} hint="Degree progress" tone="blue" icon={<Award className="w-5 h-5" />} />
        <StatCard label="Upcoming Exams" value={upcomingExams.length} hint="Scheduled assessments" tone="gold" icon={<Award className="w-5 h-5" />} />
      </div>

      <Card className="mb-6">
        <CardHeader title="Semester SGPA Progression" />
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

      <Card className="mb-6">
        <CardHeader title="Marks & Grade History" subtitle="Updated live when faculty submits exam marks" />
        <div className="p-5">
          <DataTable
            rows={examResults}
            exportName={`ward-results-${ward.regNo}.csv`}
            columns={[
              { key: "semesterCode", label: "Semester", render: (r) => <span className="whitespace-nowrap">{r.semesterCode}</span> },
              { key: "course", label: "Course", csvValue: (r) => `${r.course.code} ${r.course.title}`, render: (r) => <span className="font-semibold">{r.course.code} — {r.course.title}</span> },
              { key: "internalObtained", label: "Internal", render: (r) => `${r.internalObtained}/${r.internalMax}` },
              { key: "externalObtained", label: "External", render: (r) => `${r.externalObtained}/${r.externalMax}` },
              { key: "totalMarks", label: "Total" },
              { key: "grade", label: "Grade", render: (r) => <Badge tone={r.status === "PASS" ? "success" : "danger"}>{r.grade} ({r.gradePoint})</Badge> },
            ]}
          />
        </div>
      </Card>

      {upcomingExams.length > 0 && (
        <Card>
          <CardHeader title="Upcoming Examinations" />
          <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingExams.map((ex: any) => (
              <div key={ex.id} className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 text-xs">
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-[#102A56] dark:text-blue-300">{ex.courseCode}</span>
                  <Badge tone="gold">{formatDateShort(ex.date)}</Badge>
                </div>
                <p className="font-semibold text-sm">{ex.courseTitle}</p>
                <p className="text-[#64748B] mt-1">{ex.examType} · {ex.startTime}–{ex.endTime}</p>
                <p className="text-[#64748B]">{ex.hall} · Seat {ex.seatNo}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </PortalShell>
  );
}
