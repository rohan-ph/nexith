"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  MessageSquare,
  Settings2,
  Sparkles,
  Upload,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, Button, Card, CardHeader, Modal, Skeleton, StatCard, Tabs } from "@/components/ui";
import { formatDateShort, formatINR, formatTimeAgo } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function StudentDashboard() {
  const { lang, user } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [spotTab, setSpotTab] = useState("ACADEMICS");
  const [actionPlanOpen, setActionPlanOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full" />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (!data?.student) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
          Welcome, {user?.name}
        </h2>
        <p className="text-sm text-[#64748B] mt-2">
          Use the left sidebar or press Ctrl + K to open your role console.
        </p>
      </Card>
    );
  }

  const { student, kpis, todaysClasses, courseAttendance, performanceChart, pendingAssignments, upcomingExams, announcements, events, messages, recentFeedbacks, actionPlan } = data;
  const nowHHMM = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
  const greeting =
    new Date().getHours() < 12
      ? t(lang, "goodMorning")
      : new Date().getHours() < 17
      ? t(lang, "goodAfternoon")
      : t(lang, "goodEvening");

  const spotCategories = ["ACADEMICS", "EVENTS", "RESEARCH", "INNOVATION", "GENERAL"];
  const filteredAnnouncements = announcements.filter((a: any) => a.category === spotTab);
  const showWidget = (id: string) => !hiddenWidgets.includes(id);

  const toggleWidget = (id: string) => {
    setHiddenWidgets((prev) => (prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      {/* Header Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {greeting}, {student.name.split(" ")[0]}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-[#102A56] dark:text-blue-300">{student.regNo}</span>
            <span>·</span>
            <span>{student.department}</span>
            <span>·</span>
            <span>{student.semesterCode} (Sec {student.section})</span>
            <span>·</span>
            <span>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", year: "numeric" })}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setActionPlanOpen(true)}>
            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
            Action Plan ({actionPlan.length})
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCustomizeOpen(true)}>
            <Settings2 className="w-3.5 h-3.5" />
            Customize
          </Button>
          <Link href="/assistant">
            <Button size="sm" variant="gold">
              <Sparkles className="w-3.5 h-3.5" />
              Ask AI
            </Button>
          </Link>
        </div>
      </div>

      {/* Row 1: KPI Cards */}
      {showWidget("kpis") && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label={t(lang, "overallAttendance")}
            value={`${kpis.attendance.percentage}%`}
            tone={kpis.attendance.status === "LOW" ? "danger" : kpis.attendance.status === "WATCH" ? "warning" : "success"}
            icon={<CheckCircle2 className="w-5 h-5" />}
            hint={`${kpis.totalPresent}/${kpis.totalClasses} classes · Min ${kpis.threshold}%`}
            action={
              <Link href="/academics/attendance" className="font-semibold text-[#2563EB] hover:underline">
                Details
              </Link>
            }
          />
          <StatCard
            label={t(lang, "currentCgpa")}
            value={kpis.cgpa.toFixed(2)}
            tone="navy"
            icon={<Award className="w-5 h-5" />}
            hint={`Prev SGPA ${kpis.prevSgpa} · ${student.earnedCredits}/${student.totalCreditsRequired} credits`}
            action={
              <Link href="/examinations" className="font-semibold text-[#2563EB] hover:underline">
                Grades
              </Link>
            }
          />
          <StatCard
            label={t(lang, "pendingAssignments")}
            value={kpis.pendingAssignmentsCount}
            tone={kpis.pendingAssignmentsCount > 0 ? "warning" : "success"}
            icon={<Upload className="w-5 h-5" />}
            hint={kpis.nearestDeadline ? `Next due ${formatDateShort(kpis.nearestDeadline)}` : "All caught up"}
            action={
              <Link href="/academics/assignments" className="font-semibold text-[#2563EB] hover:underline">
                Upload
              </Link>
            }
          />
          <StatCard
            label={t(lang, "outstandingFees")}
            value={formatINR(kpis.outstandingFee)}
            tone={kpis.outstandingFee > 0 ? "blue" : "success"}
            icon={<Wallet className="w-5 h-5" />}
            hint={kpis.nextFeeDueDate ? `Due ${formatDateShort(kpis.nextFeeDueDate)}` : "No pending dues"}
            action={
              kpis.outstandingFee > 0 ? (
                <Link href="/finance" className="px-2.5 py-1 rounded-lg bg-[#102A56] text-white text-[11px] font-semibold hover:bg-[#1a3d7a]">
                  {t(lang, "payNow")}
                </Link>
              ) : (
                <Badge tone="success">Paid</Badge>
              )
            }
          />
        </div>
      )}

      {/* Row 2: Today's Timetable + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {showWidget("timetable") && (
          <Card className="lg:col-span-2">
            <CardHeader
              title={t(lang, "todaysTimetable")}
              subtitle={data.isSundayFallback ? "Showing Monday schedule (no Sunday classes)" : "Live status highlighted for current time"}
              action={
                <Link href="/academics/timetable" className="text-xs font-medium text-[#2563EB] hover:underline inline-flex items-center gap-1">
                  Full Timetable <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            />
            <div className="p-4 space-y-2.5">
              {todaysClasses.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#64748B]">No classes scheduled today.</p>
              ) : (
                todaysClasses.map((cls: any, i: number) => {
                  const status =
                    cls.endTime < nowHHMM
                      ? "Completed"
                      : cls.startTime <= nowHHMM && cls.endTime >= nowHHMM
                      ? "Ongoing"
                      : "Upcoming";
                  const isNext = status === "Ongoing" || (status === "Upcoming" && todaysClasses.slice(0, i).every((p: any) => p.endTime < nowHHMM));
                  return (
                    <div
                      key={cls.id}
                      className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                        isNext
                          ? "border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30"
                          : "border-[#E2E8F0] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-1.5 h-10 rounded-full shrink-0" style={{ backgroundColor: cls.color }} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#102A56] dark:text-blue-300">{cls.courseCode}</span>
                            <Badge tone={cls.type === "LAB" ? "gold" : "neutral"}>{cls.type}</Badge>
                            {isNext && <Badge tone="blue">{status === "Ongoing" ? "Now" : "Next Class"}</Badge>}
                          </div>
                          <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate">{cls.courseTitle}</p>
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                            {cls.faculty} · Room {cls.room}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-200 inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                          {cls.startTime} – {cls.endTime}
                        </p>
                        <p className={`text-[11px] mt-0.5 font-medium ${status === "Completed" ? "text-[#16A34A]" : status === "Ongoing" ? "text-[#2563EB]" : "text-[#64748B]"}`}>
                          {status}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        )}

        {showWidget("quickActions") && (
          <Card>
            <CardHeader title={t(lang, "quickActions")} subtitle="One-click access to frequent tools" />
            <div className="p-4 grid grid-cols-2 gap-2.5">
              {[
                { label: "View Attendance", href: "/academics/attendance", icon: CheckCircle2 },
                { label: "Check Marks", href: "/examinations", icon: Award },
                { label: "Upload Assignment", href: "/academics/assignments", icon: Upload },
                { label: "View Timetable", href: "/academics/timetable", icon: CalendarDays },
                { label: "Pay Fees", href: "/finance", icon: CreditCard },
                { label: "Apply Leave", href: "/hostel", icon: Clock },
                { label: "Hall Ticket", href: "/examinations", icon: FileText },
                { label: "Request Cert.", href: "/services", icon: ClipboardList },
              ].map((qa) => {
                const Icon = qa.icon;
                return (
                  <Link
                    key={qa.label}
                    href={qa.href}
                    className="flex flex-col items-start gap-2 p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition"
                  >
                    <div className="h-8 w-8 rounded-lg bg-[#102A56]/6 dark:bg-blue-500/15 text-[#102A56] dark:text-blue-300 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium text-[#0F172A] dark:text-slate-100 leading-tight">{qa.label}</span>
                  </Link>
                );
              })}
            </div>
          </Card>
        )}
      </div>

      {/* Row 3: Charts */}
      {showWidget("charts") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader
              title="Subject-wise Attendance"
              subtitle={`Minimum required threshold: ${kpis.threshold}%`}
            />
            <div className="p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={courseAttendance} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: "#64748B" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748B" }} />
                  <Tooltip
                    formatter={(val: any) => [`${val}%`, "Attendance"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }}
                  />
                  <ReferenceLine y={kpis.threshold} stroke="#DC2626" strokeDasharray="4 4" />
                  <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {courseAttendance.map((entry: any) => (
                      <Cell
                        key={entry.code}
                        fill={entry.percentage < kpis.threshold ? "#DC2626" : entry.percentage < kpis.threshold + 10 ? "#D97706" : "#102A56"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader title="Semester-wise SGPA Trend" subtitle="Academic progression across completed semesters" />
            <div className="p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceChart} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                  <XAxis dataKey="semester" tick={{ fontSize: 11, fill: "#64748B" }} />
                  <YAxis domain={[6, 10]} tick={{ fontSize: 11, fill: "#64748B" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Line type="monotone" dataKey="sgpa" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: "#102A56" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* Row 4: Spotlight Announcements + Mentor + Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {showWidget("announcements") && (
          <Card className="lg:col-span-2">
            <CardHeader
              title={t(lang, "announcements")}
              subtitle="Official circulars & updates by category"
              action={
                <Tabs
                  active={spotTab}
                  onChange={setSpotTab}
                  tabs={spotCategories.map((c) => ({
                    id: c,
                    label: c.charAt(0) + c.slice(1).toLowerCase(),
                    count: announcements.filter((a: any) => a.category === c).length,
                  }))}
                />
              }
            />
            <div className="p-4 divide-y divide-[#E2E8F0] dark:divide-slate-800">
              {filteredAnnouncements.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">No notices in this category.</p>
              ) : (
                filteredAnnouncements.map((a: any) => (
                  <div key={a.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{a.title}</p>
                      <span className="text-[11px] text-[#94A3B8] shrink-0">{formatTimeAgo(a.publishedAt)}</span>
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">{a.content}</p>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}

        {showWidget("mentor") && (
          <Card>
            <CardHeader
              title="Mentor / Proctor Messages"
              subtitle={student.mentor ? `${student.mentor.name} · Cabin ${student.mentor.cabin}` : "Assigned Faculty Mentor"}
              action={
                <Link href="/academics/mentor" className="text-xs font-medium text-[#2563EB] hover:underline">
                  Message
                </Link>
              }
            />
            <div className="p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">No mentor messages yet.</p>
              ) : (
                messages.slice(0, 3).map((m: any) => (
                  <div key={m.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-[#E2E8F0] dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">{m.subject}</p>
                      {!m.read && <span className="h-2 w-2 rounded-full bg-[#2563EB] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1 line-clamp-2">{m.body}</p>
                    <p className="text-[10px] text-[#94A3B8] mt-1.5 inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> {m.fromUser.name}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Row 5: Remaining VTOP Reference Widgets (Courses, Assignments, Events, Feedback, Exams) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {showWidget("courses") && (
          <Card>
            <CardHeader
              title="Current Semester Course Registration"
              subtitle={`${student.semesterCode} · ${courseAttendance.length} Registered Courses`}
              action={
                <Link href="/academics/registration" className="text-xs font-medium text-[#2563EB] hover:underline">
                  Manage
                </Link>
              }
            />
            <div className="p-4 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[#64748B] border-b border-[#E2E8F0] dark:border-slate-800">
                    <th className="pb-2">Course</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2 text-right">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {courseAttendance.map((c: any) => (
                    <tr key={c.code}>
                      <td className="py-2.5 pr-2">
                        <p className="font-semibold text-[#0F172A] dark:text-white">{c.code} — {c.title}</p>
                      </td>
                      <td className="py-2.5"><Badge>{c.category}</Badge></td>
                      <td className={`py-2.5 text-right font-semibold ${c.percentage < kpis.threshold ? "text-[#DC2626]" : "text-[#16A34A]"}`}>
                        {c.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {showWidget("assignments") && (
          <Card>
            <CardHeader
              title="Upcoming Digital Assignments"
              subtitle="Submit before deadline to avoid late penalties"
              action={
                <Link href="/academics/assignments" className="text-xs font-medium text-[#2563EB] hover:underline">
                  View All
                </Link>
              }
            />
            <div className="p-4 space-y-2.5">
              {pendingAssignments.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#64748B]">No pending digital assignments!</p>
              ) : (
                pendingAssignments.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">{a.title}</p>
                      <p className="text-[11px] text-[#64748B]">{a.courseCode} · Due {formatDateShort(a.dueDate)}</p>
                    </div>
                    <Badge tone="warning">Pending</Badge>
                  </div>
                ))
              )}
              {upcomingExams.length > 0 && (
                <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">Next Examination</p>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#102A56]/[0.04] dark:bg-blue-950/30">
                    <div>
                      <p className="text-xs font-semibold text-[#102A56] dark:text-blue-200">{upcomingExams[0].course.code} — {upcomingExams[0].course.title}</p>
                      <p className="text-[11px] text-[#64748B]">{upcomingExams[0].examType} · {upcomingExams[0].hall} (Seat {upcomingExams[0].seatNo})</p>
                    </div>
                    <Badge tone="gold">{formatDateShort(upcomingExams[0].date)}</Badge>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {showWidget("events") && (
          <Card>
            <CardHeader
              title="Clubs & Campus Events"
              subtitle="Ongoing & forthcoming student activities"
              action={
                <Link href="/events" className="text-xs font-medium text-[#2563EB] hover:underline">
                  Explore
                </Link>
              }
            />
            <div className="p-4 space-y-2.5">
              {events.slice(0, 4).map((ev: any) => (
                <div key={ev.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">{ev.title}</p>
                    <p className="text-[11px] text-[#64748B]">{ev.clubName} · {ev.date}</p>
                  </div>
                  <Badge tone={ev.status === "ONGOING" ? "success" : "blue"}>{ev.status}</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {showWidget("feedback") && (
          <Card>
            <CardHeader
              title="Last Five Feedback Details"
              subtitle="Recent course, hostel & campus feedback submissions"
              action={
                <Link href="/feedback" className="text-xs font-medium text-[#2563EB] hover:underline">
                  Submit New
                </Link>
              }
            />
            <div className="p-4 space-y-2">
              {recentFeedbacks.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between gap-2 py-2 border-b last:border-0 border-[#E2E8F0] dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#0F172A] dark:text-white truncate">{f.targetName}</p>
                    <p className="text-[11px] text-[#64748B]">{f.category} {f.isAnonymous ? "· Anonymous" : ""}</p>
                  </div>
                  <Badge tone="success">{f.rating}/5 · {f.status}</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Action Plan Modal */}
      <Modal open={actionPlanOpen} onClose={() => setActionPlanOpen(false)} title="Academic Performance Action Plan">
        {actionPlan.length === 0 ? (
          <div className="py-6 text-center">
            <BookOpen className="w-8 h-8 text-[#16A34A] mx-auto mb-2" />
            <p className="text-sm font-semibold">All courses are on track!</p>
            <p className="text-xs text-[#64748B] mt-1">You meet the minimum {kpis.threshold}% attendance requirement in every subject.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {actionPlan.map((item: any, idx: number) => (
              <div key={idx} className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20">
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">{item.course}</p>
                <p className="text-xs text-[#D97706] font-medium mt-0.5">{item.issue}</p>
                <p className="text-xs text-[#475569] dark:text-slate-300 mt-1">{item.action}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Customize Widgets Modal */}
      <Modal open={customizeOpen} onClose={() => setCustomizeOpen(false)} title="Customize Dashboard Widgets">
        <div className="space-y-2">
          {[
            { id: "kpis", label: "KPI Summary Cards" },
            { id: "timetable", label: "Today's Timetable" },
            { id: "quickActions", label: "Quick Actions" },
            { id: "charts", label: "Attendance & SGPA Charts" },
            { id: "announcements", label: "Spotlight Announcements" },
            { id: "mentor", label: "Mentor / Proctor Messages" },
            { id: "courses", label: "Registered Courses Table" },
            { id: "assignments", label: "Upcoming Digital Assignments" },
            { id: "events", label: "Clubs & Events Feed" },
            { id: "feedback", label: "Last Five Feedback Details" },
          ].map((w) => (
            <label key={w.id} className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <span className="text-xs font-medium">{w.label}</span>
              <input
                type="checkbox"
                checked={showWidget(w.id)}
                onChange={() => toggleWidget(w.id)}
                className="rounded border-slate-300 text-[#102A56]"
              />
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
