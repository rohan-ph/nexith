"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, FileUp, FolderCheck } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton, StatCard } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function AdmissionsPage() {
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [docType, setDocType] = useState("APAAR_ID");
  const [fileName, setFileName] = useState("");

  const load = () => fetch("/api/services", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "uploadDoc", docType, fileName }),
    });
    if (res.ok) {
      toast.success("Document uploaded for verification.");
      setOpen(false);
      setFileName("");
      load();
    } else toast.error("Upload failed.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const student = data.student;
  const docs: any[] = student?.admissionDocs || [];

  return (
    <PortalShell>
      <PageHeader
        title="Admissions & Document Verification"
        subtitle="Admission status, APAAR/ABC ID, academic certificates & registrar verification"
        action={<Button size="sm" onClick={() => setOpen(true)}><FileUp className="w-3.5 h-3.5" /> Upload Document</Button>}
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Admission Status" value={student?.admissionStatus || "VERIFIED"} hint={`Admitted ${student?.admissionDate || "2024"}`} tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Documents Uploaded" value={docs.length} hint={`${docs.filter((d) => d.status === "VERIFIED").length} verified`} tone="navy" icon={<FolderCheck className="w-5 h-5" />} />
        <StatCard label="Pending Verification" value={docs.filter((d) => d.status === "PENDING").length} hint="Registrar check pending" tone="warning" icon={<FolderCheck className="w-5 h-5" />} />
      </div>

      <Card>
        <CardHeader title="Submitted Academic Documents" subtitle="Stored securely in private institutional storage" />
        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {docs.map((d) => (
            <div key={d.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{d.docType.replaceAll("_", " ")}</p>
                <p className="text-xs text-[#64748B]">{d.fileName}{d.remarks ? ` · ${d.remarks}` : ""}</p>
              </div>
              <Badge tone={d.status === "VERIFIED" ? "success" : d.status === "REJECTED" ? "danger" : "warning"}>{d.status}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Upload Admission / Identity Document">
        <form onSubmit={upload} className="space-y-4">
          <Select value={docType} onChange={(e) => setDocType(e.target.value)}>
            <option value="APAAR_ID">APAAR / ABC ID Card</option>
            <option value="10TH_MEMO">10th / SSC Marks Memo</option>
            <option value="12TH_MEMO">12th / Intermediate Memo</option>
            <option value="TC">Transfer Certificate</option>
            <option value="AADHAAR">Aadhaar Card</option>
            <option value="INCOME_CERT">Income Certificate</option>
            <option value="CASTE_CERT">Community Certificate</option>
          </Select>
          <Input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="e.g., APAAR_24KE1A0501.pdf" required />
          <Button type="submit" className="w-full">Upload for Verification</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
