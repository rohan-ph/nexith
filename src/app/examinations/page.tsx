"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Award, Calculator, Printer, ShieldAlert } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, Input, Modal, PageHeader, Select, Skeleton, StatCard, Tabs, Textarea } from "@/components/ui";
import { formatDateShort } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ExaminationsPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("schedule");
  const [revOpen, setRevOpen] = useState(false);
  const [revCourse, setRevCourse] = useState("");
  const [revType, setRevType] = useState("REVALUATION");
  const [revReason, setRevReason] = useState("");
  const [regCourse, setRegCourse] = useState("");
  const [regType, setRegType] = useState("ARREAR");

  // What-if CGPA predictor state
  const [expectedSgpa, setExpectedSgpa] = useState(9.0);
  const [upcomingCredits, setUpcomingCredits] = useState(20);

  const load = () =>
    fetch("/api/examinations", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.allCourses?.length && !revCourse) {
          setRevCourse(d.allCourses[0].id);
          setRegCourse(d.allCourses[0].id);
        }
      });

  useEffect(() => { load(); }, []);

  const submitReval = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/examinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revaluation", courseId: revCourse, reqType: revType, reason: revReason }),
    });
    if (res.ok) {
      toast.success("Revaluation / script view request submitted.");
      setRevOpen(false);
      setRevReason("");
      load();
    } else toast.error("Submission failed.");
  };

  const registerExam = async () => {
    const res = await fetch("/api/examinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "registerExam", courseId: regCourse, examType: regType }),
    });
    if (res.ok) {
      toast.success(`${regType} examination registered.`);
      load();
    } else toast.error("Registration failed.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const student = data.student;
  const currentCgpa = student?.cgpa ?? 0;
  const earned = student?.earnedCredits ?? 0;
  const predictedCgpa = earned + upcomingCredits > 0 ? ((currentCgpa * earned + expectedSgpa * upcomingCredits) / (earned + upcomingCredits)).toFixed(2) : "0.00";

  return (
    <PortalShell>
      <PageHeader
        title="Examinations & Results"
        subtitle="Exam timetable, seating, hall ticket, weighted marks, grade history, revaluation & CGPA predictor"
        action={
          <div className="flex flex-wrap gap-2 no-print">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" />
              Hall Ticket / Print
            </Button>
            <Button size="sm" onClick={() => setRevOpen(true)}>
              Apply Revaluation
            </Button>
          </div>
        }
      />

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Current CGPA" value={currentCgpa.toFixed(2)} hint={`${earned} credits earned`} tone="navy" icon={<Award className="w-5 h-5" />} />
        <StatCard label="Upcoming Exams" value={(data.schedules || []).length} hint="Hall & seat numbers published" tone="blue" icon={<Award className="w-5 h-5" />} />
        <StatCard label="What-if Predicted CGPA" value={predictedCgpa} hint={`If next ${upcomingCredits}cr SGPA = ${expectedSgpa}`} tone="gold" icon={<Calculator className="w-5 h-5" />} />
      </div>

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "schedule", label: "Schedule & Seating" },
            { id: "results", label: "Marks & Grade History" },
            { id: "analytics", label: "SGPA & What-if Predictor" },
            { id: "arrear", label: "Arrear / Revaluation" },
            { id: "rules", label: "Rules & Online Exams" },
          ]}
        />
      </div>

      {tab === "schedule" && (
        <Card>
          <CardHeader title="Examination Schedule & Seating Arrangement" subtitle="Downloadable Hall Ticket summary (use Print button)" />
          <div className="p-5">
            <DataTable
              rows={data.schedules || []}
              exportName="campusledger-exam-schedule.csv"
              columns={[
                { key: "date", label: "Date", render: (r) => formatDateShort(r.date) },
                { key: "course", label: "Course", csvValue: (r) => `${r.course.code} ${r.course.title}`, render: (r) => <span className="font-semibold">{r.course.code} — {r.course.title}</span> },
                { key: "examType", label: "Type", render: (r) => <Badge tone="blue">{r.examType}</Badge> },
                { key: "time", label: "Time", csvValue: (r) => `${r.startTime}-${r.endTime}`, render: (r) => `${r.startTime} – ${r.endTime}` },
                { key: "hall", label: "Hall" },
                { key: "seatNo", label: "Seat", render: (r) => <Badge tone="gold">{r.seatNo}</Badge> },
              ]}
            />
          </div>
        </Card>
      )}

      {tab === "results" && (
        <Card>
          <CardHeader title="Semester Marks & Grade History" subtitle="Internal (40) + External (60) weighted breakdown" />
          <div className="p-5">
            <DataTable
              rows={data.results || []}
              exportName="campusledger-grade-history.csv"
              columns={[
                { key: "semesterCode", label: "Semester" },
                { key: "course", label: "Course", csvValue: (r) => `${r.course.code} ${r.course.title}`, render: (r) => <span className="font-semibold">{r.course.code} — {r.course.title}</span> },
                { key: "internalObtained", label: "Internal", render: (r) => `${r.internalObtained}/${r.internalMax}` },
                { key: "externalObtained", label: "External", render: (r) => `${r.externalObtained}/${r.externalMax}` },
                { key: "totalMarks", label: "Total" },
                { key: "grade", label: "Grade", render: (r) => <Badge tone="success">{r.grade} ({r.gradePoint})</Badge> },
                { key: "credits", label: "Credits" },
                { key: "status", label: "Result", render: (r) => <Badge tone={r.status === "PASS" ? "success" : "danger"}>{r.status}</Badge> },
              ]}
            />
          </div>
        </Card>
      )}

      {tab === "analytics" && (
        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader title="SGPA vs Cumulative CGPA" />
            <div className="p-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.sgpaHistory || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                  <XAxis dataKey="semester" tick={{ fontSize: 11, fill: "#64748B" }} />
                  <YAxis domain={[6, 10]} tick={{ fontSize: 11, fill: "#64748B" }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="sgpa" name="SGPA" stroke="#2563EB" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="cgpa" name="CGPA" stroke="#D4A843" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader title="What-if CGPA Predictor" subtitle="Estimate cumulative CGPA after next semester" />
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Expected Next Semester SGPA (0 – 10)</label>
                <Input type="number" step="0.1" min={0} max={10} value={expectedSgpa} onChange={(e) => setExpectedSgpa(Number(e.target.value))} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Upcoming Semester Credits</label>
                <Input type="number" min={1} max={35} value={upcomingCredits} onChange={(e) => setUpcomingCredits(Number(e.target.value))} />
              </div>
              <div className="p-4 rounded-xl bg-[#102A56] text-white flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-100">Projected Cumulative CGPA</p>
                  <p className="text-3xl font-bold mt-1">{predictedCgpa}</p>
                </div>
                <Badge tone="gold">{Number(predictedCgpa) >= currentCgpa ? "↑ Improving" : "↓ Lower"}</Badge>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === "arrear" && (
        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader title="Arrear / Supplementary / Make-up Registration" />
            <div className="p-5 space-y-3">
              <Select value={regCourse} onChange={(e) => setRegCourse(e.target.value)}>
                {(data.allCourses || []).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.code} — {c.title}</option>
                ))}
              </Select>
              <Select value={regType} onChange={(e) => setRegType(e.target.value)}>
                <option value="ARREAR">Regular Arrear (₹750)</option>
                <option value="SUPPLEMENTARY">Supplementary Exam (₹750)</option>
                <option value="MAKEUP">Make-up Exam (₹1,000)</option>
              </Select>
              <Button className="w-full" onClick={registerExam}>Register for Examination</Button>
              <div className="pt-3 space-y-2">
                {(data.registrations || []).map((r: any) => (
                  <div key={r.id} className="p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex justify-between text-xs">
                    <span><strong>{r.course.code}</strong> · {r.examType}</span>
                    <Badge tone="success">{r.status} (₹{r.feeAmount})</Badge>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Revaluation & Answer Script Requests" />
            <div className="p-5 space-y-2.5">
              {(data.revaluations || []).length === 0 ? (
                <p className="text-xs text-[#64748B] py-4">No revaluation applications yet.</p>
              ) : (
                data.revaluations.map((rv: any) => (
                  <div key={rv.id} className="p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-semibold">{rv.course.code} — {rv.reqType}</p>
                      <p className="text-[#64748B]">{rv.reason}</p>
                    </div>
                    <Badge tone="warning">{rv.status}</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {tab === "rules" && (
        <Card className="p-5 space-y-3 text-xs text-[#475569] dark:text-slate-300">
          <div className="flex items-center gap-2 text-[#102A56] dark:text-blue-300 font-semibold text-sm">
            <ShieldAlert className="w-4 h-4" /> Examination Code of Conduct & Online Exam Guidelines
          </div>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Carry a valid Digital or Physical CampusLedger Student ID and Hall Ticket to every examination hall.</li>
            <li>Electronic smartwatches, phones, and unauthorized notes are strictly prohibited inside exam venues.</li>
            <li>Minimum attendance threshold (configured by CampusLedger Admin) is mandatory to appear for end-semester examinations.</li>
            <li>Online comprehensive assessments follow automated proctoring checks and stable broadband prerequisites.</li>
            <li>Grading formula: R23 10-point scale (O=10, A=9, B+=8, B=7, C=6, D=5, F=0), configurable per regulation.</li>
          </ul>
        </Card>
      )}

      <Modal open={revOpen} onClose={() => setRevOpen(false)} title="Apply for Revaluation / Answer Script View">
        <form onSubmit={submitReval} className="space-y-4">
          <Select value={revCourse} onChange={(e) => setRevCourse(e.target.value)}>
            {(data.allCourses || []).map((c: any) => (
              <option key={c.id} value={c.id}>{c.code} — {c.title}</option>
            ))}
          </Select>
          <Select value={revType} onChange={(e) => setRevType(e.target.value)}>
            <option value="REVALUATION">Revaluation</option>
            <option value="SCRIPT_VIEW">Answer Script Viewing</option>
          </Select>
          <Textarea rows={3} value={revReason} onChange={(e) => setRevReason(e.target.value)} placeholder="Provide reason for request..." required />
          <Button type="submit" className="w-full">Submit Application</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
