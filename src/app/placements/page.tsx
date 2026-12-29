"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Briefcase, CheckCircle2, Plus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useApp } from "@/components/AppContext";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Skeleton, StatCard, Textarea } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function PlacementsPage() {
  const { user } = useApp();
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [ctc, setCtc] = useState("");
  const [location, setLocation] = useState("");
  const [deadline, setDeadline] = useState("");
  const [minCgpa, setMinCgpa] = useState("6.5");
  const [description, setDescription] = useState("");

  const load = () => fetch("/api/placements", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const apply = async (driveId: string) => {
    const res = await fetch("/api/placements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "apply", driveId }),
    });
    const out = await res.json();
    if (res.ok) {
      toast.success("Application submitted!");
      load();
    } else toast.error(out.error || "Not eligible");
  };

  const createDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/placements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "createDrive", company, role, ctc, location, deadline, minCgpa: Number(minCgpa), description }),
    });
    if (res.ok) {
      toast.success("Placement drive published.");
      setOpen(false);
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const isOfficer = ["PLACEMENT_OFFICER", "ADMIN"].includes(user?.role || "");
  const studentCgpa = data.student?.cgpa ?? 8.0;

  return (
    <PortalShell>
      <PageHeader
        title="Placement & Training Portal"
        subtitle="Campus drives, eligibility checker, applications, interviews & placement stats"
        action={isOfficer ? <Button size="sm" onClick={() => setOpen(true)}><Plus className="w-3.5 h-3.5" /> New Drive</Button> : null}
      />

      <div className="grid sm:grid-cols-4 gap-4 mb-6">
        <StatCard label="Open Drives" value={data.stats?.openDrives ?? 0} tone="navy" icon={<Briefcase className="w-5 h-5" />} />
        <StatCard label="Total Applications" value={data.stats?.totalApps ?? 0} tone="blue" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Average CTC (Demo)" value={data.stats?.avgPackage ?? "₹7.2 LPA"} tone="gold" icon={<Briefcase className="w-5 h-5" />} />
        <StatCard label="Your CGPA" value={studentCgpa.toFixed(2)} hint="Used for eligibility check" tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {(data.drives || []).map((d: any) => {
          const eligible = studentCgpa >= d.minCgpa;
          const myApp = user?.role === "STUDENT" ? d.apps?.[0] : null;
          return (
            <Card key={d.id}>
              <CardHeader
                title={d.company}
                subtitle={`${d.role} · ${d.location}`}
                action={<Badge tone="gold">{d.ctc}</Badge>}
              />
              <div className="p-5 space-y-3">
                <p className="text-xs text-[#64748B]">{d.description}</p>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <Badge tone={eligible ? "success" : "danger"}>Min CGPA: {d.minCgpa}</Badge>
                  <Badge>{d.branches.join(", ")}</Badge>
                  <Badge tone="warning">Deadline: {formatDateShort(d.deadline)}</Badge>
                </div>
                {user?.role === "STUDENT" && (
                  myApp ? (
                    <Badge tone="success">Status: {myApp.status}{myApp.interviewDate ? ` · Interview ${myApp.interviewDate}` : ""}</Badge>
                  ) : (
                    <Button size="sm" disabled={!eligible} onClick={() => apply(d.id)}>
                      {eligible ? "Apply Now" : "Not Eligible"}
                    </Button>
                  )
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Publish Placement Drive">
        <form onSubmit={createDrive} className="space-y-3">
          <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company Name" required />
          <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role Title" required />
          <div className="grid grid-cols-2 gap-2">
            <Input value={ctc} onChange={(e) => setCtc(e.target.value)} placeholder="e.g., ₹8.0 LPA" required />
            <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" required />
            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
            <Input type="number" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)} placeholder="Min CGPA" required />
          </div>
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Job description..." required />
          <Button type="submit" className="w-full">Publish Drive</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
