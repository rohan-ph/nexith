"use client";

import React, { useEffect, useState } from "react";
import { Mail, MapPin, Megaphone, Phone } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, PageHeader, Skeleton } from "@/components/ui";
import { formatTimeAgo } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentMentorPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data?.ward) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const { ward, announcements } = data;

  return (
    <PortalShell>
      <PageHeader title="Mentor Contact & College Notices" subtitle={`Direct academic contact and official announcements for ${ward.name}`} />

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 h-fit space-y-4">
          <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300">Assigned Faculty Mentor</h3>
          {ward.mentor ? (
            <div className="space-y-3">
              <div className="h-14 w-14 rounded-2xl bg-[#102A56] text-white font-bold text-lg flex items-center justify-center">
                {ward.mentor.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="text-base font-bold">{ward.mentor.name}</p>
                <p className="text-xs text-[#64748B]">{ward.mentor.officeHours}</p>
              </div>
              <div className="space-y-2 pt-3 border-t border-[#E2E8F0] dark:border-slate-800 text-xs">
                <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#64748B]" /> Cabin {ward.mentor.cabin}</p>
                <p className="flex items-center gap-2 text-[#2563EB]"><Mail className="w-4 h-4" /> {ward.mentor.email}</p>
                <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#64748B]" /> {ward.mentor.phone}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">No mentor assigned.</p>
          )}
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="College Announcements" action={<Megaphone className="w-4 h-4 text-[#D4A843]" />} />
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
            {announcements.map((a: any) => (
              <div key={a.id} className="py-4 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold">{a.title}</p>
                  <Badge tone="blue">{a.category}</Badge>
                </div>
                <p className="text-xs text-[#64748B]">{a.content}</p>
                <p className="text-[11px] text-[#94A3B8]">{formatTimeAgo(a.publishedAt)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}
