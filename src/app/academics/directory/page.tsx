"use client";

import React, { useEffect, useState } from "react";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Card, CardHeader, Input, PageHeader, Skeleton } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function DirectoryPage() {
  const [data, setData] = useState<any>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/academics?view=directory", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const faculty = (data.faculty || []).filter((f: any) =>
    `${f.user.name} ${f.department.code} ${f.specialization}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <PortalShell>
      <PageHeader
        title="Departments, HOD & Faculty Directory"
        subtitle="Academic leadership contacts, cabins, and office hours across CampusLedger"
        action={<Input className="w-64 h-9 text-xs" placeholder="Search faculty or dept..." value={q} onChange={(e) => setQ(e.target.value)} />}
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {(data.departments || []).map((d: any) => (
          <Card key={d.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Badge tone="gold">{d.code}</Badge>
              <Building2 className="w-4 h-4 text-[#64748B]" />
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">{d.name}</h3>
            <p className="text-xs text-[#64748B] mt-2">HOD: <span className="font-medium text-[#0F172A] dark:text-slate-200">{d.hodName}</span></p>
            <p className="text-xs text-[#64748B]">Dean: {d.deanName}</p>
            <p className="text-[11px] text-[#64748B] mt-1 inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {d.block}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Faculty Directory" subtitle={`${faculty.length} faculty members`} />
        <div className="p-5 grid md:grid-cols-2 gap-4">
          {faculty.map((f: any) => (
            <div key={f.id} className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{f.user.name}</p>
                <Badge tone="blue">{f.department.code}</Badge>
              </div>
              <p className="text-xs text-[#64748B]">{f.designation} · Cabin {f.cabin}</p>
              <p className="text-xs text-[#475569] dark:text-slate-300">{f.specialization}</p>
              <p className="text-[11px] text-[#64748B]">Office Hours: {f.officeHours}</p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-[#2563EB]">
                <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" /> {f.user.email}</span>
                {f.user.phone && <span className="inline-flex items-center gap-1 text-[#64748B]"><Phone className="w-3 h-3" /> {f.user.phone}</span>}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </PortalShell>
  );
}
