"use client";

import React, { useEffect, useState } from "react";
import { Clock, Download, Printer } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, PageHeader, Skeleton, Tabs } from "@/components/ui";
import { FULL_DAY_NAMES } from "@/lib/constants";
import { downloadICS } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function TimetablePage() {
  const [data, setData] = useState<any>(null);
  const [view, setView] = useState("weekly");
  const [selectedDay, setSelectedDay] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 1 : d;
  });

  useEffect(() => {
    fetch("/api/academics", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <PortalShell>
        <Skeleton className="h-80 w-full" />
      </PortalShell>
    );
  }

  const slots: any[] = data.timetable || [];
  const days = [1, 2, 3, 4, 5, 6];
  const times = ["09:15", "10:15", "11:30", "14:00", "15:00"];
  const dailySlots = slots.filter((s) => s.dayOfWeek === selectedDay).sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <PortalShell>
      <PageHeader
        title="Class Timetable"
        subtitle="Weekly schedule, mobile daily timeline, and calendar export"
        action={
          <div className="flex flex-wrap gap-2 no-print">
            <Tabs
              active={view}
              onChange={setView}
              tabs={[
                { id: "weekly", label: "Weekly Grid" },
                { id: "daily", label: "Daily Timeline" },
              ]}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadICS(
                  "mycampus-timetable.ics",
                  slots.map((s) => ({
                    title: `${s.courseCode} - ${s.courseTitle}`,
                    dayOfWeek: s.dayOfWeek,
                    startTime: s.startTime,
                    endTime: s.endTime,
                    room: s.room,
                  }))
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              Export .ICS
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </Button>
          </div>
        }
      />

      {view === "weekly" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800">
                  <th className="p-3 text-left font-semibold text-[#64748B] w-24">Day</th>
                  {times.map((tm) => (
                    <th key={tm} className="p-3 text-left font-semibold text-[#64748B]">{tm}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {days.map((d) => (
                  <tr key={d} className={d === new Date().getDay() ? "bg-blue-50/40 dark:bg-blue-950/20" : ""}>
                    <td className="p-3 font-bold text-[#102A56] dark:text-blue-300 align-top">
                      {FULL_DAY_NAMES[d]}
                    </td>
                    {times.map((tm) => {
                      const slot = slots.find((s) => s.dayOfWeek === d && s.startTime === tm);
                      return (
                        <td key={tm} className="p-2 align-top">
                          {slot ? (
                            <div
                              className="p-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xs"
                              style={{ borderLeftWidth: 4, borderLeftColor: slot.color }}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-[#0F172A] dark:text-white">{slot.courseCode}</span>
                                <Badge tone={slot.type === "LAB" ? "gold" : "neutral"}>{slot.type}</Badge>
                              </div>
                              <p className="text-[11px] text-[#475569] dark:text-slate-300 truncate mt-0.5">{slot.courseTitle}</p>
                              <p className="text-[10px] text-[#64748B] mt-1">{slot.room} · {slot.startTime}-{slot.endTime}</p>
                            </div>
                          ) : (
                            <div className="h-14 rounded-xl border border-dashed border-slate-200 dark:border-slate-800" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {days.map((d) => (
              <Button key={d} size="sm" variant={selectedDay === d ? "primary" : "outline"} onClick={() => setSelectedDay(d)}>
                {FULL_DAY_NAMES[d].slice(0, 3)}
              </Button>
            ))}
          </div>
          <div className="space-y-3">
            {dailySlots.length === 0 ? (
              <Card className="p-8 text-center text-xs text-[#64748B]">No classes scheduled on {FULL_DAY_NAMES[selectedDay]}.</Card>
            ) : (
              dailySlots.map((slot) => (
                <Card key={slot.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="w-1.5 h-12 rounded-full" style={{ backgroundColor: slot.color }} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#102A56] dark:text-blue-300">{slot.courseCode}</span>
                        <Badge tone={slot.type === "LAB" ? "gold" : "blue"}>{slot.type}</Badge>
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">{slot.courseTitle}</p>
                      <p className="text-xs text-[#64748B]">{slot.faculty} · Room {slot.room}</p>
                    </div>
                  </div>
                  <div className="text-right text-xs font-semibold inline-flex items-center gap-1 shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                    {slot.startTime}–{slot.endTime}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </PortalShell>
  );
}
