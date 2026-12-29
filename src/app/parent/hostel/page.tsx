"use client";

import React, { useEffect, useState } from "react";
import { Building2, Wrench } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, PageHeader, Skeleton } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentHostelPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data?.ward) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const { ward, hostelLeaves, hostelComplaints } = data;

  return (
    <PortalShell>
      <PageHeader
        title="Hostel & Leave Log"
        subtitle={`${ward.name} (${ward.regNo}) · Accommodation details, outing approvals & complaints`}
      />

      <Card className="p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-[#102A56]/8 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold">{ward.isHosteller ? `${ward.hostelBlock} · Room ${ward.roomNo}` : "Day Scholar"}</p>
            <p className="text-xs text-[#64748B]">{ward.isHosteller ? ward.messName : ward.busRoute || "No hostel allotted"}</p>
          </div>
        </div>
        <Badge tone={ward.isHosteller ? "blue" : "neutral"}>{ward.isHosteller ? "Hosteller" : "Day Scholar"}</Badge>
      </Card>

      <Card className="mb-6">
        <CardHeader title="Leave & Outing History" subtitle="Mentor and Warden approval records" />
        <div className="p-5 space-y-3">
          {hostelLeaves.length === 0 ? (
            <p className="text-xs text-[#64748B]">No leave applications recorded.</p>
          ) : (
            hostelLeaves.map((lv: any) => (
              <div key={lv.id} className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="text-sm font-semibold">{lv.leaveType.replaceAll("_", " ")} → {lv.visitingPlace}</p>
                  <p className="text-[#64748B] mt-0.5">{formatDateShort(lv.fromDate)} ({lv.fromTime}) to {formatDateShort(lv.toDate)} ({lv.toTime})</p>
                  <p className="text-[#475569] dark:text-slate-300 mt-1">Reason: {lv.reason}</p>
                </div>
                <div className="text-right space-y-1">
                  <Badge tone={lv.status === "APPROVED" ? "success" : lv.status === "REJECTED" ? "danger" : "warning"}>{lv.status}</Badge>
                  <p className="text-[11px] text-[#64748B]">Mentor: {lv.mentorStatus} · Warden: {lv.wardenStatus}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card>
        <CardHeader title="Maintenance / Mess Complaints" action={<Wrench className="w-4 h-4 text-[#64748B]" />} />
        <div className="p-5 space-y-2.5">
          {hostelComplaints.length === 0 ? (
            <p className="text-xs text-[#64748B]">No complaints logged.</p>
          ) : (
            hostelComplaints.map((c: any) => (
              <div key={c.id} className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold">{c.type}</p>
                  <p className="text-[#64748B]">{c.summary}</p>
                </div>
                <Badge tone={c.status === "RESOLVED" ? "success" : "warning"}>{c.status}</Badge>
              </div>
            ))
          )}
        </div>
      </Card>
    </PortalShell>
  );
}
