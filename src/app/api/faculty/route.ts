import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requireApiAuth } from "@/lib/auth";
import { computeAttendanceAdvice } from "@/lib/utils";

function gradeFromTotal(total: number) {
  if (total >= 90) return { grade: "O", gradePoint: 10, status: "PASS" };
  if (total >= 80) return { grade: "A", gradePoint: 9, status: "PASS" };
  if (total >= 70) return { grade: "B+", gradePoint: 8, status: "PASS" };
  if (total >= 60) return { grade: "B", gradePoint: 7, status: "PASS" };
  if (total >= 50) return { grade: "C", gradePoint: 6, status: "PASS" };
  if (total >= 40) return { grade: "D", gradePoint: 5, status: "PASS" };
  return { grade: "F", gradePoint: 0, status: "FAIL" };
}

export async function GET() {
  const { session, error } = await requireApiAuth(["FACULTY"]);
  if (error || !session) return error;

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const threshold = settings?.attendanceThreshold ?? 75;

  const courses = await prisma.course.findMany({
    include: {
      department: true,
      faculty: { include: { user: { select: { name: true } } } },
      timetableSlots: true,
      materials: { orderBy: { uploadedAt: "desc" } },
      enrollments: {
        where: { status: "REGISTERED" },
        include: {
          student: {
            include: {
              user: { select: { name: true, email: true, phone: true } },
              department: { select: { code: true } },
            },
          },
          attendance: { orderBy: { date: "desc" } },
        },
      },
      assignments: {
        include: {
          submissions: {
            include: { student: { select: { regNo: true, user: { select: { name: true } } } } },
            orderBy: { submittedAt: "desc" },
          },
        },
        orderBy: { dueDate: "desc" },
      },
      examResults: {
        include: { student: { select: { regNo: true, user: { select: { name: true } } } } },
      },
    },
    orderBy: { code: "asc" },
  });

  const discrepancies = await prisma.attendanceDiscrepancy.findMany({
    include: {
      course: { select: { code: true, title: true } },
      student: { select: { regNo: true, user: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  const leaves = await prisma.hostelLeaveRequest.findMany({
    include: {
      student: { select: { regNo: true, hostelBlock: true, roomNo: true, user: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  const students = await prisma.studentProfile.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true } },
      department: { select: { code: true, name: true } },
      enrollments: {
        where: { status: "REGISTERED" },
        include: { attendance: true, course: { select: { code: true } } },
      },
      hostelLeaves: { where: { status: { in: ["SUBMITTED", "MENTOR_APPROVED"] } } },
    },
    orderBy: { regNo: "asc" },
  });

  const studentSummaries = students.map((s) => {
    const total = s.enrollments.reduce((acc, e) => acc + e.attendance.length, 0);
    const present = s.enrollments.reduce(
      (acc, e) => acc + e.attendance.filter((a) => ["PRESENT", "OD", "MEDICAL"].includes(a.status)).length,
      0
    );
    const advice = computeAttendanceAdvice(present, total, threshold);
    return {
      id: s.id,
      regNo: s.regNo,
      name: s.user.name,
      email: s.user.email,
      phone: s.user.phone,
      department: s.department.code,
      semesterCode: s.semesterCode,
      section: s.section,
      cgpa: s.cgpa,
      attendancePct: advice.percentage,
      attendanceStatus: advice.status,
      present,
      total,
      pendingLeaves: s.hostelLeaves.length,
    };
  });

  const announcements = await prisma.announcement.findMany({
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
    take: 12,
  });

  const todayDay = new Date().getDay() === 0 ? 1 : new Date().getDay();
  const todaysClasses = courses
    .flatMap((c) =>
      c.timetableSlots
        .filter((s) => s.dayOfWeek === todayDay)
        .map((s) => ({
          id: s.id,
          courseId: c.id,
          courseCode: c.code,
          courseTitle: c.title,
          room: s.room,
          startTime: s.startTime,
          endTime: s.endTime,
          type: s.type,
          color: c.color,
          studentCount: c.enrollments.length,
        }))
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const pendingSubmissions = courses.reduce(
    (sum, c) =>
      sum +
      c.assignments.reduce(
        (s2, a) => s2 + a.submissions.filter((sub) => sub.status !== "EVALUATED").length,
        0
      ),
    0
  );

  return NextResponse.json({
    settings,
    threshold,
    kpis: {
      totalCourses: courses.length,
      totalStudents: students.length,
      pendingSubmissions,
      pendingApprovals:
        discrepancies.filter((d) => d.status === "PENDING").length +
        leaves.filter((l) => l.status === "SUBMITTED" || l.status === "MENTOR_APPROVED").length,
    },
    todaysClasses,
    courses,
    students: studentSummaries,
    discrepancies,
    leaves,
    announcements,
  });
}

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("markAttendance"),
    courseId: z.string(),
    date: z.string(),
    slotLabel: z.string().default("09:15-10:15"),
    records: z.array(
      z.object({
        enrollmentId: z.string(),
        status: z.enum(["PRESENT", "ABSENT", "OD", "MEDICAL"]),
      })
    ),
  }),
  z.object({
    action: z.literal("createAssignment"),
    courseId: z.string(),
    title: z.string().min(3),
    description: z.string().min(5),
    dueDate: z.string(),
    maxMarks: z.number().int().min(1).max(100),
    weightage: z.number().int().min(1).max(100).optional(),
  }),
  z.object({
    action: z.literal("evaluateSubmission"),
    submissionId: z.string(),
    marks: z.number().min(0).max(100),
    feedback: z.string().optional(),
  }),
  z.object({
    action: z.literal("addMaterial"),
    courseId: z.string(),
    title: z.string().min(3),
    unit: z.string().min(2),
    type: z.enum(["NOTES", "SLIDES", "VIDEO", "QUESTION_PAPER", "SYLLABUS"]),
    fileName: z.string().min(2),
  }),
  z.object({
    action: z.literal("saveExamMarks"),
    courseId: z.string(),
    studentId: z.string(),
    semesterCode: z.string().default("SEM-V"),
    internalObtained: z.number().min(0).max(40),
    externalObtained: z.number().min(0).max(60),
  }),
  z.object({
    action: z.literal("publishAnnouncement"),
    title: z.string().min(3),
    content: z.string().min(5),
    category: z.enum(["ACADEMICS", "EVENTS", "RESEARCH", "INNOVATION", "GENERAL"]),
  }),
  z.object({
    action: z.literal("resolveDiscrepancy"),
    id: z.string(),
    status: z.enum(["APPROVED", "REJECTED"]),
    resolution: z.string().optional(),
  }),
  z.object({
    action: z.literal("reviewLeave"),
    id: z.string(),
    decision: z.enum(["APPROVED", "REJECTED"]),
    remarks: z.string().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["FACULTY"]);
  if (error || !session) return error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const d = parsed.data;

  if (d.action === "markAttendance") {
    for (const r of d.records) {
      await prisma.attendanceRecord.upsert({
        where: {
          enrollmentId_date_slotLabel: {
            enrollmentId: r.enrollmentId,
            date: d.date,
            slotLabel: d.slotLabel,
          },
        },
        create: {
          enrollmentId: r.enrollmentId,
          date: d.date,
          slotLabel: d.slotLabel,
          status: r.status,
          markedBy: session.name,
        },
        update: { status: r.status, markedBy: session.name },
      });
    }
    await logAudit(session.userId, "MARK_ATTENDANCE", "Course", d.courseId, `${d.date} (${d.records.length})`);
    return NextResponse.json({ ok: true, count: d.records.length });
  }

  if (d.action === "createAssignment") {
    const asg = await prisma.assignment.create({
      data: {
        courseId: d.courseId,
        title: d.title,
        description: d.description,
        dueDate: new Date(d.dueDate),
        maxMarks: d.maxMarks,
        weightage: d.weightage ?? 10,
      },
    });
    await logAudit(session.userId, "CREATE_ASSIGNMENT", "Assignment", asg.id, d.title);
    return NextResponse.json({ assignment: asg });
  }

  if (d.action === "evaluateSubmission") {
    const sub = await prisma.assignmentSubmission.update({
      where: { id: d.submissionId },
      data: { marks: d.marks, feedback: d.feedback || "", status: "EVALUATED" },
    });
    await logAudit(session.userId, "GRADE_ASSIGNMENT", "AssignmentSubmission", sub.id, `Marks=${d.marks}`);
    return NextResponse.json({ submission: sub });
  }

  if (d.action === "addMaterial") {
    const mat = await prisma.courseMaterial.create({
      data: {
        courseId: d.courseId,
        title: d.title,
        unit: d.unit,
        type: d.type,
        fileName: d.fileName,
        fileUrl: "#uploaded-by-faculty",
        uploadedBy: session.name,
      },
    });
    await logAudit(session.userId, "ADD_MATERIAL", "CourseMaterial", mat.id, d.title);
    return NextResponse.json({ material: mat });
  }

  if (d.action === "saveExamMarks") {
    const course = await prisma.course.findUnique({ where: { id: d.courseId } });
    if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    const totalMarks = Number((d.internalObtained + d.externalObtained).toFixed(1));
    const g = gradeFromTotal(totalMarks);

    const res = await prisma.examResult.upsert({
      where: {
        studentId_courseId_semesterCode: {
          studentId: d.studentId,
          courseId: d.courseId,
          semesterCode: d.semesterCode,
        },
      },
      create: {
        studentId: d.studentId,
        courseId: d.courseId,
        semesterCode: d.semesterCode,
        internalMax: 40,
        internalObtained: d.internalObtained,
        externalMax: 60,
        externalObtained: d.externalObtained,
        totalMarks,
        grade: g.grade,
        gradePoint: g.gradePoint,
        credits: course.credits,
        status: g.status,
        examMonth: "Dec 2026",
      },
      update: {
        internalObtained: d.internalObtained,
        externalObtained: d.externalObtained,
        totalMarks,
        grade: g.grade,
        gradePoint: g.gradePoint,
        status: g.status,
      },
    });

    // Recompute student CGPA
    const allRes = await prisma.examResult.findMany({ where: { studentId: d.studentId } });
    const pts = allRes.reduce((s, r) => s + r.gradePoint * r.credits, 0);
    const cred = allRes.reduce((s, r) => s + r.credits, 0);
    if (cred > 0) {
      await prisma.studentProfile.update({
        where: { id: d.studentId },
        data: { cgpa: Number((pts / cred).toFixed(2)) },
      });
    }

    await logAudit(session.userId, "SAVE_EXAM_MARKS", "ExamResult", res.id, `${totalMarks}/100 (${g.grade})`);
    return NextResponse.json({ result: res });
  }

  if (d.action === "publishAnnouncement") {
    const ann = await prisma.announcement.create({
      data: { title: d.title, content: d.content, category: d.category, createdById: session.userId },
    });
    await logAudit(session.userId, "PUBLISH_ANNOUNCEMENT", "Announcement", ann.id, d.title);
    return NextResponse.json({ announcement: ann });
  }

  if (d.action === "reviewLeave") {
    const isApproved = d.decision === "APPROVED";
    const updated = await prisma.hostelLeaveRequest.update({
      where: { id: d.id },
      data: {
        mentorStatus: d.decision,
        wardenStatus: d.decision,
        status: isApproved ? "APPROVED" : "REJECTED",
        qrToken: isApproved ? `KEC-PASS-${crypto.randomBytes(6).toString("hex").toUpperCase()}` : null,
        qrExpiresAt: isApproved ? new Date(Date.now() + 3 * 24 * 3600 * 1000) : null,
        remarks: d.remarks || `Reviewed by ${session.name}`,
      },
    });
    await logAudit(session.userId, `LEAVE_${d.decision}`, "HostelLeaveRequest", updated.id);
    return NextResponse.json({ leave: updated });
  }

  const disc = await prisma.attendanceDiscrepancy.update({
    where: { id: d.id },
    data: { status: d.status, resolution: d.resolution || `Marked ${d.status} by ${session.name}` },
  });
  return NextResponse.json({ discrepancy: disc });
}
