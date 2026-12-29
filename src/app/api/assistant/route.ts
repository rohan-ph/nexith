import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, requireApiAuth } from "@/lib/auth";
import { computeAttendanceAdvice, formatINR } from "@/lib/utils";

const schema = z.object({ question: z.string().min(2).max(500) });

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  if (settings && !settings.aiAssistantEnabled) {
    return NextResponse.json({
      answer: "The CampusLedger AI Assistant is currently disabled by the administrator.",
      sources: [],
    });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid question." }, { status: 400 });
  }

  const q = parsed.data.question.toLowerCase();
  const threshold = settings?.attendanceThreshold ?? 75;

  let studentId = await getAuthorizedStudentProfileId(session);
  if (!studentId && ["ADMIN", "PRINCIPAL", "HOD", "FACULTY", "MENTOR"].includes(session.role)) {
    const first = await prisma.studentProfile.findFirst({ select: { id: true } });
    studentId = first?.id ?? null;
  }

  if (!studentId) {
    return NextResponse.json({
      answer: "No student record is linked to your account. Please ask about institution announcements or log in with a Student or Parent demo account for personalized answers.",
      sources: ["RBAC Policy"],
    });
  }

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      user: { select: { name: true } },
      enrollments: {
        where: { status: "REGISTERED" },
        include: {
          course: {
            include: {
              faculty: { include: { user: { select: { name: true } } } },
              timetableSlots: true,
              assignments: { include: { submissions: { where: { studentId } } } },
              examSchedules: true,
            },
          },
          attendance: true,
        },
      },
      feeItems: true,
      hostelLeaves: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!student) {
    return NextResponse.json({ answer: "Student record unavailable.", sources: [] });
  }

  const sources: string[] = [];

  // 1. Attendance query
  if (q.includes("attendance") || q.includes("75") || q.includes("reach") || q.includes("miss") || q.includes("skip")) {
    sources.push("Attendance Records", `Policy Threshold (${threshold}%)`);
    const stats = student.enrollments.map((e) => {
      const total = e.attendance.length;
      const present = e.attendance.filter((a) => a.status === "PRESENT" || a.status === "OD" || a.status === "MEDICAL").length;
      return {
        code: e.course.code,
        title: e.course.title,
        present,
        total,
        ...computeAttendanceAdvice(present, total, threshold),
      };
    });

    const match = stats.find(
      (s) => q.includes(s.code.toLowerCase()) || q.includes(s.title.toLowerCase().split(" ")[0])
    );

    if (match) {
      const advice =
        match.classesNeeded > 0
          ? `You must attend the next **${match.classesNeeded} consecutive class(es)** without missing to reach ${threshold}%.`
          : `You are above ${threshold}% and can safely miss up to **${match.canMiss} class(es)** while staying at or above ${threshold}%.`;
      return NextResponse.json({
        answer: `Your attendance in **${match.code} — ${match.title}** is **${match.percentage}%** (${match.present}/${match.total} classes).\n\n${advice}`,
        sources,
      });
    }

    const totalPresent = stats.reduce((s, c) => s + c.present, 0);
    const totalConducted = stats.reduce((s, c) => s + c.total, 0);
    const overall = computeAttendanceAdvice(totalPresent, totalConducted, threshold);
    const low = stats.filter((s) => s.percentage < threshold);
    const lowText = low.length
      ? `\n\nAttention needed:\n${low.map((l) => `- **${l.code} — ${l.title}**: ${l.percentage}% (attend next **${l.classesNeeded}** classes to reach ${threshold}%)`).join("\n")}`
      : `\n\nAll enrolled subjects are currently at or above ${threshold}%.`;

    return NextResponse.json({
      answer: `Your overall attendance is **${overall.percentage}%** (${totalPresent}/${totalConducted} classes).${lowText}`,
      sources,
    });
  }

  // 2. Next class / timetable
  if (q.includes("next class") || q.includes("timetable") || q.includes("schedule") || q.includes("today")) {
    sources.push("Timetable Slots");
    const now = new Date();
    const day = now.getDay() === 0 ? 1 : now.getDay();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const todaySlots = student.enrollments
      .flatMap((e) =>
        e.course.timetableSlots
          .filter((s) => s.dayOfWeek === day)
          .map((s) => ({
            code: e.course.code,
            title: e.course.title,
            room: s.room,
            startTime: s.startTime,
            endTime: s.endTime,
            faculty: e.course.faculty?.user?.name || "TBA",
          }))
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const next = todaySlots.find((s) => s.endTime >= hhmm) || todaySlots[0];
    if (!next) {
      return NextResponse.json({ answer: "No classes are scheduled for today in your registered timetable.", sources });
    }
    return NextResponse.json({
      answer: `Your next scheduled class is **${next.code} — ${next.title}** from **${next.startTime} to ${next.endTime}** in Room **${next.room}** with **${next.faculty}**.\n\nTotal classes today: ${todaySlots.length}.`,
      sources,
    });
  }

  // 3. Exam query
  if (q.includes("exam") || q.includes("mid") || q.includes("hall") || q.includes("seat")) {
    sources.push("Examination Schedule");
    const exams = student.enrollments
      .flatMap((e) => e.course.examSchedules.map((x) => ({ code: e.course.code, title: e.course.title, ...x })))
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!exams.length) {
      return NextResponse.json({ answer: "No upcoming examinations are published for your courses yet.", sources });
    }
    const next = exams[0];
    return NextResponse.json({
      answer: `Your next examination is **${next.code} — ${next.title}** (${next.examType}) on **${next.date}** from **${next.startTime} to ${next.endTime}**.\n\nVenue: **${next.hall}**, Seat: **${next.seatNo}**.`,
      sources,
    });
  }

  // 4. Assignments query
  if (q.includes("assignment") || q.includes("pending") || q.includes("deadline") || q.includes("homework")) {
    sources.push("Assignments & Submissions");
    const pending = student.enrollments
      .flatMap((e) =>
        e.course.assignments
          .filter((a) => a.submissions.length === 0)
          .map((a) => ({ code: e.course.code, title: a.title, dueDate: a.dueDate.toISOString().slice(0, 10) }))
      )
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    if (!pending.length) {
      return NextResponse.json({ answer: "You have no pending assignment submissions. Great job!", sources });
    }
    return NextResponse.json({
      answer: `You have **${pending.length} pending assignment(s)**:\n${pending.map((p) => `- **${p.code}**: ${p.title} (Due: ${p.dueDate})`).join("\n")}`,
      sources,
    });
  }

  // 5. Fees query
  if (q.includes("fee") || q.includes("balance") || q.includes("pay") || q.includes("due")) {
    sources.push("Finance Ledger");
    const outstanding = student.feeItems.reduce((s, f) => s + Math.max(0, f.amount - f.paidAmount), 0);
    const pendingItems = student.feeItems.filter((f) => f.amount > f.paidAmount);
    if (outstanding <= 0) {
      return NextResponse.json({ answer: "All your fees are currently paid. Outstanding balance: **₹0**.", sources });
    }
    return NextResponse.json({
      answer: `Your total outstanding fee balance is **${formatINR(outstanding)}**:\n${pendingItems.map((f) => `- **${f.title}**: ${formatINR(f.amount - f.paidAmount)} remaining (Due: ${f.dueDate})`).join("\n")}`,
      sources,
    });
  }

  // 6. CGPA query
  if (q.includes("cgpa") || q.includes("sgpa") || q.includes("grade") || q.includes("credit")) {
    sources.push("Student Academic Profile");
    return NextResponse.json({
      answer: `Your current CGPA is **${student.cgpa.toFixed(2)}** with **${student.earnedCredits} / ${student.totalCreditsRequired}** credits earned.`,
      sources,
    });
  }

  // 7. Hostel leave query
  if (q.includes("leave") || q.includes("hostel") || q.includes("pass")) {
    sources.push("Hostel Leave Requests");
    const latest = student.hostelLeaves[0];
    if (!latest) return NextResponse.json({ answer: "You have no hostel leave requests on record.", sources });
    return NextResponse.json({
      answer: `Your latest leave request (${latest.leaveType} to **${latest.visitingPlace}**, ${latest.fromDate} → ${latest.toDate}) is currently **${latest.status}**.${latest.qrToken ? ` QR Pass token: \`${latest.qrToken}\`.` : ""}`,
      sources,
    });
  }

  return NextResponse.json({
    answer: `I can look up your **authorized MYCAMPUS records** in real time. Try asking:\n- "What is my next class?"\n- "What is my attendance in Data Structures?"\n- "How many classes should I attend to reach ${threshold}%?"\n- "When is my next examination?"\n- "Which assignments are pending?"\n- "What is my outstanding fee balance?"\n- "What is my current CGPA?"`,
    sources: ["MYCAMPUS Knowledge Router"],
  });
}
