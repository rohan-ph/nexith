"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, FileUp } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, DataTable, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentAssignmentsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data?.ward) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const { ward, assignments } = data;
  const pending = assignments.filter((a: any) => a.status === "PENDING").length;
  const evaluated = assignments.filter((a: any) => a.status === "EVALUATED").length;

  return (
    <PortalShell>
      <PageHeader title="Assignments & Feedback" subtitle={`${ward.name} (${ward.regNo}) · Submission status, scores & faculty remarks`} />

      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        <StatCard label="Total Assignments" value={assignments.length} tone="navy" icon={<FileUp className="w-5 h-5" />} />
        <StatCard label="Pending Submission" value={pending} tone={pending > 0 ? "warning" : "success"} icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Evaluated" value={evaluated} tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
      </div>

      <Card>
        <CardHeader title="All Assignments" subtitle="Updated automatically when faculty posts or grades work" />
        <div className="p-5">
          <DataTable
            rows={assignments}
            exportName={`ward-assignments-${ward.regNo}.csv`}
            columns={[
              { key: "courseCode", label: "Course" },
              { key: "title", label: "Assignment Title" },
              { key: "dueDate", label: "Due Date", render: (r) => formatDateShort(r.dueDate) },
              { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "EVALUATED" ? "success" : r.status === "SUBMITTED" ? "blue" : "warning"}>{r.status}</Badge> },
              { key: "marks", label: "Marks", render: (r) => (r.marks != null ? `${r.marks}/${r.maxMarks}` : "—") },
              { key: "feedback", label: "Faculty Remarks", render: (r) => r.feedback || "—" },
            ]}
          />
        </div>
      </Card>
    </PortalShell>
  );
}
