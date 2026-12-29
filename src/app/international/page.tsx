"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Globe, Plus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, Input, Modal, PageHeader, Select, Skeleton, Textarea } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function InternationalPage() {
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("EXCHANGE");
  const [country, setCountry] = useState("");
  const [university, setUniversity] = useState("");
  const [program, setProgram] = useState("");
  const [remarks, setRemarks] = useState("");

  const load = () => fetch("/api/international", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/international", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, country, university, program, remarks }),
    });
    if (res.ok) {
      toast.success("International application submitted.");
      setOpen(false);
      setCountry("");
      setUniversity("");
      setProgram("");
      setRemarks("");
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="International Relations"
        subtitle="Semester abroad, student exchange, international internships & credit transfer (toggleable by Admin)"
        action={data.enabled ? <Button size="sm" onClick={() => setOpen(true)}><Plus className="w-3.5 h-3.5" /> Apply</Button> : null}
      />

      {!data.enabled ? (
        <Card className="p-10 text-center">
          <Globe className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
          <p className="text-sm font-semibold">Module Disabled</p>
          <p className="text-xs text-[#64748B] mt-1">Administrators can re-enable International Relations in Admin Settings.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {(data.requests || []).map((r: any) => (
            <Card key={r.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="blue">{r.type.replaceAll("_", " ")}</Badge>
                <Badge tone={r.status === "APPROVED" ? "success" : "warning"}>{r.status}</Badge>
              </div>
              <h3 className="text-sm font-bold">{r.university}</h3>
              <p className="text-xs text-[#64748B]">{r.country} · {r.program}</p>
              {r.remarks && <p className="text-xs text-[#475569] dark:text-slate-300">{r.remarks}</p>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New International Program Application">
        <form onSubmit={submit} className="space-y-3">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="EXCHANGE">Student Exchange Program</option>
            <option value="SEMESTER_ABROAD">Semester Abroad (SAP)</option>
            <option value="INTL_INTERNSHIP">International Internship</option>
            <option value="CREDIT_TRANSFER">Credit Transfer Request</option>
            <option value="INBOUND">Inbound Request</option>
            <option value="OUTBOUND">Outbound Request</option>
          </Select>
          <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" required />
          <Input value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="Partner University" required />
          <Input value={program} onChange={(e) => setProgram(e.target.value)} placeholder="Program / Term" required />
          <Textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Notes or goals..." />
          <Button type="submit" className="w-full">Submit Application</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
