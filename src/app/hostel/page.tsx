"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Building2, Plus, QrCode, Utensils, Wrench } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useApp } from "@/components/AppContext";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton, Tabs, Textarea } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function HostelPage() {
  const { user } = useApp();
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("leave");
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [compOpen, setCompOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState<any>(null);
  const [qrImg, setQrImg] = useState("");

  const [leaveType, setLeaveType] = useState("WEEKEND_OUTING");
  const [visitingPlace, setVisitingPlace] = useState("");
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [fromTime, setFromTime] = useState("10:00");
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [toTime, setToTime] = useState("18:00");
  const [reason, setReason] = useState("");

  const [compType, setCompType] = useState("MESS");
  const [compSummary, setCompSummary] = useState("");

  const load = () => fetch("/api/hostel", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const showQR = async (leave: any) => {
    setQrOpen(leave);
    const url = await QRCode.toDataURL(
      JSON.stringify({
        token: leave.qrToken,
        student: leave.student?.regNo || user?.loginId,
        type: leave.leaveType,
        validUntil: leave.toDate,
      }),
      { width: 220, margin: 2, color: { dark: "#102A56", light: "#FFFFFF" } }
    );
    setQrImg(url);
  };

  const applyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hostel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "applyLeave", leaveType, visitingPlace, fromDate, fromTime, toDate, toTime, reason }),
    });
    if (res.ok) {
      toast.success("Leave request submitted for Mentor & Warden approval.");
      setLeaveOpen(false);
      setVisitingPlace("");
      setReason("");
      load();
    } else toast.error("Failed to submit leave.");
  };

  const reviewLeave = async (id: string, action: "mentorReview" | "wardenReview", decision: string) => {
    const res = await fetch("/api/hostel", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, id, decision }),
    });
    if (res.ok) {
      toast.success(`Leave updated: ${decision}`);
      load();
    }
  };

  const submitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hostel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complaint", type: compType, summary: compSummary }),
    });
    if (res.ok) {
      toast.success("Complaint logged.");
      setCompOpen(false);
      setCompSummary("");
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const isMentor = ["MENTOR", "ADMIN", "PRINCIPAL"].includes(user?.role || "");
  const isWarden = ["HOSTEL_WARDEN", "ADMIN", "PRINCIPAL"].includes(user?.role || "");

  return (
    <PortalShell>
      <PageHeader
        title="Hostel & Mess Management"
        subtitle={
          data.student?.roomNo
            ? `${data.student.hostelBlock} · Room ${data.student.roomNo} · ${data.student.messName}`
            : "Leave & outing approvals, verifiable QR passes, mess menu & maintenance"
        }
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setCompOpen(true)}><Wrench className="w-3.5 h-3.5" /> Complaint</Button>
            <Button size="sm" onClick={() => setLeaveOpen(true)}><Plus className="w-3.5 h-3.5" /> Apply Leave</Button>
          </div>
        }
      />

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "leave", label: "Leave & QR Passes", count: data.leaves?.length || 0 },
            { id: "mess", label: "Weekly Mess Menu" },
            { id: "complaints", label: "Complaints", count: data.complaints?.length || 0 },
          ]}
        />
      </div>

      {tab === "leave" && (
        <div className="space-y-3">
          {(data.leaves || []).map((lv: any) => (
            <Card key={lv.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="navy">{lv.leaveType.replaceAll("_", " ")}</Badge>
                    <Badge tone={lv.status === "APPROVED" ? "success" : lv.status === "REJECTED" || lv.status === "REVOKED" ? "danger" : "warning"}>
                      {lv.status}
                    </Badge>
                    <span className="text-[11px] text-[#64748B]">Mentor: {lv.mentorStatus} · Warden: {lv.wardenStatus}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white mt-2">
                    {lv.student?.user?.name ? `${lv.student.user.name} (${lv.student.regNo}) → ` : ""}
                    {lv.visitingPlace}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">{lv.fromDate} ({lv.fromTime}) to {lv.toDate} ({lv.toTime})</p>
                  <p className="text-xs text-[#475569] dark:text-slate-300 mt-1">{lv.reason}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {lv.qrToken && lv.status === "APPROVED" && (
                    <Button size="sm" variant="gold" onClick={() => showQR(lv)}>
                      <QrCode className="w-3.5 h-3.5" /> View QR Pass
                    </Button>
                  )}
                  {isMentor && lv.mentorStatus === "PENDING" && (
                    <Button size="sm" variant="outline" onClick={() => reviewLeave(lv.id, "mentorReview", "APPROVED")}>
                      Mentor Approve
                    </Button>
                  )}
                  {isWarden && lv.wardenStatus === "PENDING" && (
                    <>
                      <Button size="sm" onClick={() => reviewLeave(lv.id, "wardenReview", "APPROVED")}>Warden Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => reviewLeave(lv.id, "wardenReview", "REJECTED")}>Reject</Button>
                    </>
                  )}
                  {isWarden && lv.status === "APPROVED" && (
                    <Button size="sm" variant="danger" onClick={() => reviewLeave(lv.id, "wardenReview", "REVOKED")}>Revoke</Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "mess" && (
        <Card className="overflow-hidden">
          <CardHeader title="Weekly Mess Menu" subtitle="South & North Indian rotating hostel menu" action={<Utensils className="w-4 h-4 text-[#D4A843]" />} />
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-50 dark:bg-slate-900 text-[#64748B]">
                <tr>
                  <th className="p-3">Day</th>
                  <th className="p-3">Breakfast</th>
                  <th className="p-3">Lunch</th>
                  <th className="p-3">Snacks</th>
                  <th className="p-3">Dinner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {(data.menu || []).map((m: any) => (
                  <tr key={m.id}>
                    <td className="p-3 font-bold text-[#102A56] dark:text-blue-300">{m.day}</td>
                    <td className="p-3">{m.breakfast}</td>
                    <td className="p-3">{m.lunch}</td>
                    <td className="p-3">{m.snacks}</td>
                    <td className="p-3">{m.dinner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "complaints" && (
        <div className="space-y-3">
          {(data.complaints || []).map((c: any) => (
            <Card key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="blue">{c.type}</Badge>
                  <Badge tone={c.status === "RESOLVED" ? "success" : "warning"}>{c.status}</Badge>
                </div>
                <p className="text-sm font-medium mt-1.5">{c.summary}</p>
                {c.resolution && <p className="text-xs text-[#64748B] mt-0.5">Update: {c.resolution}</p>}
              </div>
              {isWarden && c.status !== "RESOLVED" && (
                <Button size="sm" onClick={() => fetch("/api/hostel", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resolveComplaint", id: c.id }) }).then(() => { toast.success("Marked resolved"); load(); })}>
                  Mark Resolved
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={leaveOpen} onClose={() => setLeaveOpen(false)} title="Apply Hostel Leave / Outing">
        <form onSubmit={applyLeave} className="space-y-3">
          <Select value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
            <option value="WEEKEND_OUTING">Weekend Outing</option>
            <option value="HOME_LEAVE">Home Leave</option>
            <option value="EMERGENCY">Emergency Leave</option>
            <option value="MEDICAL">Medical Leave</option>
          </Select>
          <Input value={visitingPlace} onChange={(e) => setVisitingPlace(e.target.value)} placeholder="Visiting Place" required />
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} required />
            <Input type="time" value={fromTime} onChange={(e) => setFromTime(e.target.value)} required />
            <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} required />
            <Input type="time" value={toTime} onChange={(e) => setToTime(e.target.value)} required />
          </div>
          <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for leave..." required />
          <Button type="submit" className="w-full">Submit Application</Button>
        </form>
      </Modal>

      <Modal open={compOpen} onClose={() => setCompOpen(false)} title="Log Mess / Maintenance Complaint">
        <form onSubmit={submitComplaint} className="space-y-3">
          <Select value={compType} onChange={(e) => setCompType(e.target.value)}>
            <option value="MESS">Mess Food / Hygiene</option>
            <option value="WIFI">Wi-Fi / Network</option>
            <option value="ELECTRICAL">Electrical</option>
            <option value="PLUMBING">Plumbing</option>
            <option value="CARPENTRY">Carpentry</option>
            <option value="HOUSEKEEPING">Housekeeping</option>
          </Select>
          <Textarea rows={3} value={compSummary} onChange={(e) => setCompSummary(e.target.value)} placeholder="Describe the issue clearly..." required />
          <Button type="submit" className="w-full">Submit Complaint</Button>
        </form>
      </Modal>

      <Modal open={Boolean(qrOpen)} onClose={() => setQrOpen(null)} title="Approved Digital Gate Pass">
        {qrOpen && (
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <Building2 className="w-4 h-4" /> CampusLedger Hostel Security Verification
            </div>
            {qrImg && <img src={qrImg} alt="QR Gate Pass" className="mx-auto rounded-2xl border border-[#E2E8F0] p-2 bg-white" />}
            <p className="text-xs font-mono font-bold text-[#102A56] dark:text-blue-300">{qrOpen.qrToken}</p>
            <p className="text-xs text-[#64748B]">
              {qrOpen.leaveType.replaceAll("_", " ")} to <strong>{qrOpen.visitingPlace}</strong><br />
              Valid: {qrOpen.fromDate} ({qrOpen.fromTime}) – {qrOpen.toDate} ({qrOpen.toTime})
            </p>
          </div>
        )}
      </Modal>
    </PortalShell>
  );
}
