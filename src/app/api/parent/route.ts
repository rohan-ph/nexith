import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { computeAttendanceAdvice } from "@/lib/utils";

export async function GET() {
  const { session, error } = await requireApiAuth(["PARENT"]);
  if (error || !session) return error;

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const threshold = settings?.attendanceThreshold ?? 75;

  const ward = await prisma.studentProfile.findFirst({
    where: { parentUserId: session.userId },
    include: {
      user: { select: { name: true, email: true, phone: true } },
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
                include: { submissions: true },
                orderBy: { dueDate: "asc" },
              },
              examSchedules: { orderBy: { date: "asc" } },
            },
          },
          attendance: { orderBy: { date: "desc" } },
        },
      },
      examResults: {
        include: { course: { select: { code: true, title: true } } },
        orderBy: { semesterCode: "asc" },
      },
      feeItems: { orderBy: { dueDate: "asc" } },
      payments: {
        include: { feeItem: { select: { title: true } } },
        orderBy: { paidAt: "desc" },
      },
      hostelLeaves: { orderBy: { createdAt: "desc" } },
      hostelComplaints: { orderBy: { createdAt: "desc" } },
      achievements: { orderBy: { date: "desc" } },
      bookLoans: {
        include: { book: { select: { title: true, author: true } } },
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  if (!ward) {
    return NextResponse.json({ ward: null, error: "No linked student found." }, { status: 404 });
  }

  let totalClasses = 0;
  let totalPresent = 0;
  const subjectAttendance = ward.enrollments.map((e) => {
    const total = e.attendance.length;
    const present = e.attendance.filter((a) => ["PRESENT", "OD", "MEDICAL"].includes(a.status)).length;
    totalClasses += total;
    totalPresent += present;
    return {
      code: e.course.code,
      title: e.course.title,
      faculty: e.course.faculty?.user?.name || "TBA",
      color: e.course.color,
      present,
      absent: total - present,
      total,
      ...computeAttendanceAdvice(present, total, threshold),
      recent: e.attendance.slice(0, 10).map((a) => ({ date: a.date, status: a.status })),
    };
  });

  const overallAttendance = computeAttendanceAdvice(totalPresent, totalClasses, threshold);

  const assignments = ward.enrollments.flatMap((e) =>
    e.course.assignments.map((a) => {
      const sub = a.submissions.find((s) => s.studentId === ward.id) || null;
      return {
        id: a.id,
        courseCode: e.course.code,
        title: a.title,
        dueDate: a.dueDate.toISOString(),
        maxMarks: a.maxMarks,
        status: sub ? sub.status : "PENDING",
        marks: sub?.marks ?? null,
        feedback: sub?.feedback ?? null,
        submittedAt: sub?.submittedAt?.toISOString() ?? null,
      };
    })
  );

  const timetable = ward.enrollments.flatMap((e) =>
    e.course.timetableSlots.map((s) => ({
      id: s.id,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
      room: s.room,
      type: s.type,
      courseCode: e.course.code,
      courseTitle: e.course.title,
      faculty: e.course.faculty?.user?.name || "TBA",
      color: e.course.color,
    }))
  );

  const upcomingExams = ward.enrollments
    .flatMap((e) => e.course.examSchedules.map((ex) => ({ ...ex, courseCode: e.course.code, courseTitle: e.course.title })))
    .sort((a, b) => a.date.localeCompare(b.date));

  const semMap = new Map<string, { credits: number; points: number }>();
  for (const r of ward.examResults) {
    const cur = semMap.get(r.semesterCode) || { credits: 0, points: 0 };
    cur.credits += r.credits;
    cur.points += r.gradePoint * r.credits;
    semMap.set(r.semesterCode, cur);
  }
  const semOrder = ["SEM-I", "SEM-II", "SEM-III", "SEM-IV", "SEM-V", "SEM-VI"];
  const sgpaHistory = semOrder
    .filter((s) => semMap.has(s))
    .map((semester) => {
      const d = semMap.get(semester)!;
      return { semester, sgpa: Number((d.points / Math.max(1, d.credits)).toFixed(2)) };
    });

  const totalFees = ward.feeItems.reduce((s, f) => s + f.amount, 0);
  const paidFees = ward.feeItems.reduce((s, f) => s + f.paidAmount, 0);
  const outstandingFees = Math.max(0, totalFees - paidFees);

  const announcements = await prisma.announcement.findMany({
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
    take: 8,
  });

  return NextResponse.json({
    threshold,
    ward: {
      name: ward.user.name,
      regNo: ward.regNo,
      email: ward.user.email,
      phone: ward.user.phone,
      department: ward.department.name,
      departmentCode: ward.department.code,
      program: ward.program,
      semesterCode: ward.semesterCode,
      section: ward.section,
      batchYear: ward.batchYear,
      cgpa: ward.cgpa,
      earnedCredits: ward.earnedCredits,
      totalCreditsRequired: ward.totalCreditsRequired,
      bloodGroup: ward.bloodGroup,
      dob: ward.dob,
      address: ward.address,
      isHosteller: ward.isHosteller,
      hostelBlock: ward.hostelBlock,
      roomNo: ward.roomNo,
      messName: ward.messName,
      busRoute: ward.busRoute,
      scholarshipName: ward.scholarshipName,
      admissionStatus: ward.admissionStatus,
      mentor: ward.mentor
        ? {
            name: ward.mentor.user.name,
            email: ward.mentor.user.email,
            phone: ward.mentor.user.phone,
            cabin: ward.mentor.cabin,
            officeHours: ward.mentor.officeHours,
          }
        : null,
    },
    kpis: {
      attendance: overallAttendance,
      totalPresent,
      totalClasses,
      cgpa: ward.cgpa,
      pendingAssignments: assignments.filter((a) => a.status === "PENDING").length,
      totalFees,
      paidFees,
      outstandingFees,
    },
    subjectAttendance,
    assignments,
    timetable,
    upcomingExams,
    examResults: ward.examResults,
    sgpaHistory,
    feeItems: ward.feeItems,
    payments: ward.payments,
    hostelLeaves: ward.hostelLeaves,
    hostelComplaints: ward.hostelComplaints,
    achievements: ward.achievements,
    bookLoans: ward.bookLoans,
    announcements,
  });
}
