"use client";

import React, { useEffect, useState } from "react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, DataTable, PageHeader, Skeleton } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FacultyStudentsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/faculty", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="My Students"
        subtitle="Class roster with live attendance percentages, CGPA & pending leave requests"
      />

      <Card>
        <CardHeader title="Student Directory" subtitle={`${data.students?.length || 0} active students`} />
        <div className="p-5">
          <DataTable
            rows={data.students || []}
            exportName="campusledger-faculty-students.csv"
            columns={[
              { key: "regNo", label: "Reg No" },
              { key: "name", label: "Student Name" },
              { key: "department", label: "Dept", render: (r) => <Badge tone="navy">{r.department}</Badge> },
              { key: "semesterCode", label: "Semester" },
              {
                key: "attendancePct",
                label: "Attendance",
                render: (r) => (
                  <Badge tone={r.attendancePct < data.threshold ? "danger" : r.attendancePct < data.threshold + 10 ? "warning" : "success"}>
                    {r.attendancePct}% ({r.present}/{r.total})
                  </Badge>
                ),
              },
              { key: "cgpa", label: "CGPA", render: (r) => r.cgpa.toFixed(2) },
              { key: "email", label: "Email" },
            ]}
          />
        </div>
      </Card>
    </PortalShell>
  );
}
