import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, requireApiAuth } from "@/lib/auth";
import { computeAttendanceAdvice, safeJsonParse } from "@/lib/utils";

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const threshold = settings?.attendanceThreshold ?? 75;

  // Determine target student profile (strict RBAC scoping)
  let studentId = await getAuthorizedStudentProfileId(session);
  if (!studentId && ["ADMIN", "PRINCIPAL", "HOD", "FACULTY", "MENTOR"].includes(session.role)) {
    // Allow staff previewing dashboard summary without leaking private write access
    const first = await prisma.studentProfile.findFirst({ select: { id: true } });
    studentId = first?.id ?? null;
  }

  const announcements = await prisma.announcement.findMany({
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
    take: 15,
  });

  const events = await prisma.campusEvent.findMany({
    orderBy: { date: "asc" },
    take: 6,
    include: { _count: { select: { registrations: true } } },
  });

  const messages = await prisma.message.findMany({
    where: { toUserId: session.userId },
    include: { fromUser: { select: { name: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const prefs = await prisma.dashboardPreference.findUnique({
    where: { userId: session.userId },
  });

  if (!studentId) {
    return NextResponse.json({
      role: session.role,
      settings,
      announcements,
      events,
      messages,
      student: null,
      kpis: null,
      preferences: {
        pinnedRoutes: safeJsonParse<string[]>(prefs?.pinnedRoutesJson, []),
        recentRoutes: safeJsonParse<string[]>(prefs?.recentRoutesJson, []),
        widgets: safeJsonParse<string[]>(prefs?.widgetsJson, []),
      },
    });
  }

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      user: { select: { name: true, email: true, loginId: true, phone: true } },
      department: true,
      mentor: { include: { user: { select: { name: true, email: true, phone: true } } } },
      enrollments: {
        where: { status: "REGISTERED" },
        include: {
          course: {
            include: {
              faculty: { include: { user: { select: { name: true } } } },
              timetableSlots: true,
              assignments: {
                include: { submissions: { where: { studentId } } },
              },
            },
          },
          attendance: true,
        },
      },
      examResults: true,
      feeItems: true,
      hostelLeaves: { orderBy: { createdAt: "desc" }, take: 3 },
      feedbacks: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  // Attendance stats
  let totalClasses = 0;
  let totalPresent = 0;
  const courseAttendance = student.enrollments.map((e) => {
    const conducted = e.attendance.length;
    const attended = e.attendance.filter((a) => a.status === "PRESENT" || a.status === "OD" || a.status === "MEDICAL").length;
    totalClasses += conducted;
    totalPresent += attended;
    const advice = computeAttendanceAdvice(attended, conducted, threshold);
    return {
      courseId: e.course.id,
      code: e.course.code,
      title: e.course.title,
      category: e.course.category,
      credits: e.course.credits,
      color: e.course.color,
      attended,
      conducted,
      ...advice,
    };
  });
  const overallAdvice = computeAttendanceAdvice(totalPresent, totalClasses, threshold);

  // Today's timetable
  const todayDay = new Date().getDay(); // 0=Sun..6=Sat
  const targetDay = todayDay === 0 ? 1 : todayDay;
  const todaysClasses = student.enrollments
    .flatMap((e) =>
      e.course.timetableSlots
        .filter((s) => s.dayOfWeek === targetDay)
        .map((s) => ({
          id: s.id,
          courseCode: e.course.code,
          courseTitle: e.course.title,
          faculty: e.course.faculty?.user?.name || "TBA",
          room: s.room,
          startTime: s.startTime,
          endTime: s.endTime,
          type: s.type,
          color: e.course.color,
        }))
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Assignments
  const allAssignments = student.enrollments.flatMap((e) =>
    e.course.assignments.map((a) => {
      const sub = a.submissions[0] || null;
      return {
        id: a.id,
        courseCode: e.course.code,
        courseTitle: e.course.title,
        title: a.title,
        dueDate: a.dueDate.toISOString(),
        maxMarks: a.maxMarks,
        uploaded: Boolean(sub),
        status: sub ? sub.status : "PENDING",
      };
    })
  );
  const pendingAssignments = allAssignments
    .filter((a) => !a.uploaded)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // Fees
  const totalFee = student.feeItems.reduce((s, f) => s + f.amount, 0);
  const paidFee = student.feeItems.reduce((s, f) => s + f.paidAmount, 0);
  const outstandingFee = Math.max(0, totalFee - paidFee);
  const nextFeeDue = student.feeItems
    .filter((f) => f.amount > f.paidAmount)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  // Semester SGPA progression
  const semMap = new Map<string, { credits: number; points: number }>();
  for (const r of student.examResults) {
    const cur = semMap.get(r.semesterCode) || { credits: 0, points: 0 };
    cur.credits += r.credits;
    cur.points += r.gradePoint * r.credits;
    semMap.set(r.semesterCode, cur);
  }
  const semOrder = ["SEM-I", "SEM-II", "SEM-III", "SEM-IV", "SEM-V", "SEM-VI"];
  const performanceChart = semOrder
    .filter((s) => semMap.has(s))
    .map((sem) => {
      const d = semMap.get(sem)!;
      return {
        semester: sem,
        sgpa: Number((d.points / Math.max(1, d.credits)).toFixed(2)),
        credits: d.credits,
      };
    });

  // Upcoming exams
  const courseIds = student.enrollments.map((e) => e.courseId);
  const upcomingExams = await prisma.examSchedule.findMany({
    where: { courseId: { in: courseIds } },
    include: { course: { select: { code: true, title: true } } },
    orderBy: { date: "asc" },
    take: 4,
  });

  // Last 5 feedback submissions (including anon count note)
  const recentFeedbacks = await prisma.feedbackSubmission.findMany({
    where: { OR: [{ studentId }, { isAnonymous: true }] },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, category: true, targetName: true, rating: true, status: true, isAnonymous: true },
  });

  return NextResponse.json({
    role: session.role,
    settings,
    student: {
      id: student.id,
      name: student.user.name,
      regNo: student.regNo,
      email: student.user.email,
      department: student.department.name,
      departmentCode: student.department.code,
      program: student.program,
      semester: student.semester,
      semesterCode: student.semesterCode,
      section: student.section,
      cgpa: student.cgpa,
      totalCreditsRequired: student.totalCreditsRequired,
      earnedCredits: student.earnedCredits,
      mentor: student.mentor
        ? {
            name: student.mentor.user.name,
            email: student.mentor.user.email,
            phone: student.mentor.user.phone,
            cabin: student.mentor.cabin,
          }
        : null,
      hostelBlock: student.hostelBlock,
      roomNo: student.roomNo,
      isHosteller: student.isHosteller,
    },
    kpis: {
      attendance: overallAdvice,
      totalClasses,
      totalPresent,
      threshold,
      cgpa: student.cgpa,
      prevSgpa: performanceChart.at(-2)?.sgpa ?? student.cgpa,
      pendingAssignmentsCount: pendingAssignments.length,
      nearestDeadline: pendingAssignments[0]?.dueDate ?? null,
      outstandingFee,
      totalFee,
      paidFee,
      nextFeeDueDate: nextFeeDue?.dueDate ?? null,
    },
    todaysClasses,
    isSundayFallback: todayDay === 0,
    courseAttendance,
    performanceChart,
    pendingAssignments: pendingAssignments.slice(0, 6),
    upcomingExams,
    announcements,
    events,
    messages,
    recentFeedbacks,
    actionPlan: courseAttendance
      .filter((c) => c.status !== "SAFE")
      .map((c) => ({
        course: `${c.code} — ${c.title}`,
        issue:
          c.status === "LOW"
            ? `Below ${threshold}% threshold (${c.percentage}%)`
            : `Close to threshold (${c.percentage}%)`,
        action:
          c.classesNeeded > 0
            ? `Attend next ${c.classesNeeded} consecutive class(es) without absence.`
            : `Maintain attendance; buffer of ${c.canMiss} class(es).`,
      })),
    preferences: {
      pinnedRoutes: safeJsonParse<string[]>(prefs?.pinnedRoutesJson, [
        "/academics/attendance",
        "/academics/timetable",
        "/academics/assignments",
        "/finance",
      ]),
      recentRoutes: safeJsonParse<string[]>(prefs?.recentRoutesJson, []),
      widgets: safeJsonParse<string[]>(prefs?.widgetsJson, [
        "kpis",
        "timetable",
        "quickActions",
        "charts",
        "announcements",
        "actionPlan",
        "courses",
        "events",
        "mentor",
        "assignments",
        "feedback",
      ]),
    },
  });
}
