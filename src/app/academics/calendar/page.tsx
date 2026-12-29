"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, PageHeader, Skeleton, Tabs } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function AcademicCalendarPage() {
  const [data, setData] = useState<any>(null);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    fetch("/api/academics?view=calendar", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const events: any[] = data.events || [];
  const filtered = filter === "ALL" ? events : events.filter((e) => e.category === filter);
  const tone = (cat: string) =>
    cat === "EXAM" ? "danger" : cat === "HOLIDAY" ? "success" : cat === "DEADLINE" ? "warning" : cat === "EVENT" ? "gold" : "blue";

  return (
    <PortalShell>
      <PageHeader
        title="Academic Calendar"
        subtitle={`${data.settings?.currentSemester || "SEM-V"} · ${data.settings?.currentAcademicYear || "2026-27"} key milestones & holidays`}
        action={
          <Tabs
            active={filter}
            onChange={setFilter}
            tabs={[
              { id: "ALL", label: "All" },
              { id: "INSTRUCTIONAL", label: "Classes" },
              { id: "EXAM", label: "Exams" },
              { id: "HOLIDAY", label: "Holidays" },
              { id: "DEADLINE", label: "Deadlines" },
              { id: "EVENT", label: "Events" },
            ]}
          />
        }
      />

      <div className="space-y-3">
        {filtered.map((ev) => (
          <Card key={ev.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#102A56]/8 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center shrink-0">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{ev.title}</p>
                {ev.description && <p className="text-xs text-[#64748B] mt-0.5">{ev.description}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={tone(ev.category)}>{ev.category}</Badge>
              <span className="text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                {formatDateShort(ev.date)}{ev.endDate ? ` – ${formatDateShort(ev.endDate)}` : ""}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </PortalShell>
  );
}
