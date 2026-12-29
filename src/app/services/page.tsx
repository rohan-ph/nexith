"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Award, Bus, Plus, Printer } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { KecLogo } from "@/components/KecLogo";
import { useApp } from "@/components/AppContext";
import { Badge, Button, Card, CardHeader, DataTable, Input, Modal, PageHeader, Select, Skeleton, Tabs, Textarea } from "@/components/ui";
import { BONAFIDE_PURPOSES } from "@/lib/constants";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ServicesPage() {
  const { user } = useApp();
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("requests");
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("BONAFIDE");
  const [purpose, setPurpose] = useState(BONAFIDE_PURPOSES[0]);
  const [description, setDescription] = useState("");
  const [achOpen, setAchOpen] = useState(false);
  const [achTitle, setAchTitle] = useState("");
  const [achIssuer, setAchIssuer] = useState("");

  const load = () => fetch("/api/services", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => {
    load();
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search).get("tab");
      if (p) setTab(p);
    }
  }, []);

  const submitReq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "createRequest", category, purpose, description }),
    });
    if (res.ok) {
      toast.success("Service request submitted!");
      setOpen(false);
      setDescription("");
      load();
    } else toast.error("Failed to submit request.");
  };

  const reviewReq = async (id: string, status: string) => {
    const res = await fetch("/api/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, remarks: `Updated to ${status} by ${user?.name}` }),
    });
    if (res.ok) {
      toast.success(`Request marked ${status}.`);
      load();
    }
  };

  const addAch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "addAchievement",
        title: achTitle,
        category: "CERTIFICATION",
        issuer: achIssuer,
        date: new Date().toISOString().slice(0, 10),
      }),
    });
    if (res.ok) {
      toast.success("Achievement added.");
      setAchOpen(false);
      setAchTitle("");
      setAchIssuer("");
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const student = data.student;
  const isStaff = ["ADMIN", "HOD", "PRINCIPAL", "MENTOR"].includes(user?.role || "");

  return (
    <PortalShell>
      <PageHeader
        title="Student Services & Digital ID"
        subtitle="Bonafide, transcripts, NOC, transport routes, grievances, profile & centralized approval tracking"
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setAchOpen(true)}><Award className="w-3.5 h-3.5" /> Add Achievement</Button>
            <Button size="sm" onClick={() => setOpen(true)}><Plus className="w-3.5 h-3.5" /> New Request</Button>
          </div>
        }
      />

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "requests", label: "Service Requests", count: data.requests?.length || 0 },
            { id: "id", label: "Digital Student ID" },
            { id: "profile", label: "Student Profile" },
            { id: "transport", label: "Transport Routes" },
            { id: "achievements", label: "Achievements" },
          ]}
        />
      </div>

      {tab === "requests" && (
        <Card>
          <CardHeader title="Centralized Application Tracking" subtitle="Track approvals across Academic Section, HOD, COE, and Helpdesk" />
          <div className="p-5">
            <DataTable
              rows={data.requests || []}
              exportName="kec-service-requests.csv"
              columns={[
                { key: "applicationId", label: "Application ID" },
                { key: "category", label: "Type", render: (r) => <Badge tone="blue">{r.category}</Badge> },
                { key: "purpose", label: "Purpose" },
                { key: "assignedDept", label: "Department" },
                { key: "currentStage", label: "Stage" },
                { key: "createdAt", label: "Submitted", render: (r) => formatDateShort(r.createdAt) },
                {
                  key: "status",
                  label: "Status",
                  render: (r) => (
                    <Badge tone={r.status === "APPROVED" || r.status === "COMPLETED" ? "success" : r.status === "REJECTED" ? "danger" : "warning"}>
                      {r.status}
                    </Badge>
                  ),
                },
                ...(isStaff
                  ? [
                      {
                        key: "actions",
                        label: "Action",
                        sortable: false,
                        render: (r: any) =>
                          r.status === "SUBMITTED" || r.status === "UNDER_REVIEW" ? (
                            <div className="flex gap-1">
                              <Button size="sm" onClick={() => reviewReq(r.id, "APPROVED")}>Approve</Button>
                              <Button size="sm" variant="danger" onClick={() => reviewReq(r.id, "REJECTED")}>Reject</Button>
                            </div>
                          ) : (
                            "—"
                          ),
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </Card>
      )}

      {tab === "id" && student && (
        <div className="max-w-md mx-auto">
          <div className="rounded-3xl overflow-hidden shadow-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#111A2E]">
            <div className="bg-[#102A56] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <KecLogo size={40} variant="light" />
                <div>
                  <p className="text-sm font-bold tracking-tight">KUPPAM ENGINEERING COLLEGE</p>
                  <p className="text-[10px] text-[#D4A843] font-medium">MYKEC DIGITAL STUDENT ID</p>
                </div>
              </div>
            </div>
            <div className="p-6 flex flex-col items-center text-center">
              <div className="h-20 w-20 rounded-2xl bg-[#102A56]/10 dark:bg-blue-500/20 text-[#102A56] dark:text-blue-200 font-bold text-2xl flex items-center justify-center border-2 border-[#D4A843]">
                {student.user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mt-3">{student.user.name}</h3>
              <p className="text-xs font-semibold text-[#2563EB]">{student.regNo}</p>
              <Badge tone="gold" className="mt-2">{student.program} — {student.department.code} ({student.semesterCode})</Badge>
              <div className="w-full mt-5 pt-4 border-t border-[#E2E8F0] dark:border-slate-800 grid grid-cols-2 gap-3 text-left text-xs">
                <div><span className="text-[#64748B]">Blood Group</span><p className="font-semibold">{student.bloodGroup || "O+"}</p></div>
                <div><span className="text-[#64748B]">Batch</span><p className="font-semibold">{student.batchYear}–{student.batchYear + 4}</p></div>
                <div><span className="text-[#64748B]">Hostel / Route</span><p className="font-semibold truncate">{student.isHosteller ? student.roomNo : student.busRoute}</p></div>
                <div><span className="text-[#64748B]">Phone</span><p className="font-semibold">{student.user.phone}</p></div>
              </div>
              <Button variant="outline" size="sm" className="mt-5 w-full no-print" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" /> Print Digital ID
              </Button>
            </div>
          </div>
        </div>
      )}

      {tab === "profile" && student && (
        <div className="grid md:grid-cols-2 gap-5">
          <Card className="p-5 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300 mb-3">Personal & Contact Information</h3>
            <p><span className="text-[#64748B]">Full Name:</span> <strong>{student.user.name}</strong></p>
            <p><span className="text-[#64748B]">Registration No:</span> <strong>{student.regNo}</strong></p>
            <p><span className="text-[#64748B]">Email:</span> {student.user.email}</p>
            <p><span className="text-[#64748B]">DOB:</span> {student.dob || "—"} · Blood Group: {student.bloodGroup || "—"}</p>
            <p><span className="text-[#64748B]">Address:</span> {student.address || "—"}</p>
            <p><span className="text-[#64748B]">APAAR ID:</span> {student.apaarId || "—"}</p>
          </Card>
          <Card className="p-5 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300 mb-3">Parent, Bank & Scholarship</h3>
            <p><span className="text-[#64748B]">Parent / Guardian:</span> <strong>{student.parentName || "—"}</strong> ({student.parentPhone || "—"})</p>
            <p><span className="text-[#64748B]">Bank:</span> {student.bankName || "—"} · {student.bankAccountMasked || "—"}</p>
            <p><span className="text-[#64748B]">IFSC:</span> {student.ifsc || "—"}</p>
            <p><span className="text-[#64748B]">Scholarship:</span> <Badge tone="success">{student.scholarshipName || "None"}</Badge></p>
            <p><span className="text-[#64748B]">Transport:</span> {student.busRoute || "Not opted"}</p>
          </Card>
        </div>
      )}

      {tab === "transport" && (
        <div className="grid md:grid-cols-3 gap-4">
          {(data.transportRoutes || []).map((r: any) => (
            <Card key={r.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="navy">{r.routeNo}</Badge>
                <Bus className="w-4 h-4 text-[#D4A843]" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{r.name}</h3>
              <p className="text-xs text-[#64748B]">{r.timing} · ₹{r.fee.toLocaleString("en-IN")}/yr</p>
              <p className="text-[11px] text-[#475569] dark:text-slate-300">Stops: {r.stops.join(" → ")}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === "achievements" && (
        <div className="grid md:grid-cols-2 gap-4">
          {(student?.achievements || []).map((a: any) => (
            <Card key={a.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-[#64748B]">{a.issuer} · {a.date}</p>
              </div>
              <Badge tone={a.verified ? "success" : "warning"}>{a.verified ? "Verified" : "Pending"}</Badge>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New Student Service Request">
        <form onSubmit={submitReq} className="space-y-4">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="BONAFIDE">Bonafide Certificate</option>
            <option value="TRANSCRIPT">Official Transcript</option>
            <option value="NOC">No Objection Certificate (NOC)</option>
            <option value="INTERNSHIP_PERM">Internship Permission</option>
            <option value="SCHOLARSHIP">Scholarship Assistance</option>
            <option value="TRANSPORT">Transport Registration</option>
            <option value="FACILITY">Facility Registration</option>
            <option value="LATE_HOUR">Late Hour Permission</option>
            <option value="GRIEVANCE">Grievance</option>
            <option value="HELPDESK">IT / ERP Helpdesk</option>
          </Select>
          {category === "BONAFIDE" ? (
            <Select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
              {BONAFIDE_PURPOSES.map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
          ) : (
            <Input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Purpose / Subject" required />
          )}
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide supporting details..." required />
          <Button type="submit" className="w-full">Submit Request</Button>
        </form>
      </Modal>

      <Modal open={achOpen} onClose={() => setAchOpen(false)} title="Add Achievement / Certification">
        <form onSubmit={addAch} className="space-y-4">
          <Input value={achTitle} onChange={(e) => setAchTitle(e.target.value)} placeholder="Achievement Title" required />
          <Input value={achIssuer} onChange={(e) => setAchIssuer(e.target.value)} placeholder="Issuing Organization" required />
          <Button type="submit" className="w-full">Save Achievement</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
