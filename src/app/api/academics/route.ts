import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";
import { computeAttendanceAdvice, safeJsonParse } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const threshold = settings?.attendanceThreshold ?? 75;
  const view = req.nextUrl.searchParams.get("view") || "overview";

  let studentId = await getAuthorizedStudentProfileId(session);
  if (!studentId && ["FACULTY", "MENTOR", "HOD", "PRINCIPAL", "ADMIN"].includes(session.role)) {
    const first = await prisma.studentProfile.findFirst({ select: { id: true } });
    studentId = first?.id ?? null;
  }

  if (view === "directory") {
    const departments = await prisma.department.findMany({ orderBy: { code: "asc" } });
    const faculty = await prisma.facultyProfile.findMany({
      include: { user: { select: { name: true, email: true, phone: true } }, department: true },
    });
    return NextResponse.json({ departments, faculty });
  }

  if (view === "calendar") {
    const events = await prisma.academicCalendarEvent.findMany({ orderBy: { date: "asc" } });
    return NextResponse.json({ events, settings });
  }

  if (!studentId) {
    return NextResponse.json({ error: "No student record linked." }, { status: 404 });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: {
      course: {
        include: {
          department: true,
          faculty: { include: { user: { select: { name: true, email: true, phone: true } } } },
          timetableSlots: true,
          materials: { orderBy: { uploadedAt: "desc" } },
          assignments: {
            include: { submissions: { where: { studentId } } },
            orderBy: { dueDate: "asc" },
          },
        },
      },
      attendance: { orderBy: { date: "desc" } },
    },
  });

  const registered = enrollments.filter((e) => e.status === "REGISTERED");

  const attendance = registered.map((e) => {
    const conducted = e.attendance.length;
    const attended = e.attendance.filter((a) => a.status === "PRESENT" || a.status === "OD" || a.status === "MEDICAL").length;
    const absent = conducted - attended;
    return {
      enrollmentId: e.id,
      courseId: e.course.id,
      code: e.course.code,
      title: e.course.title,
      category: e.course.category,
      credits: e.course.credits,
      faculty: e.course.faculty?.user?.name || "TBA",
      color: e.course.color,
      conducted,
      attended,
      absent,
      ...computeAttendanceAdvice(attended, conducted, threshold),
      history: e.attendance.map((a) => ({ id: a.id, date: a.date, slotLabel: a.slotLabel, status: a.status })),
    };
  });

  const timetable = registered.flatMap((e) =>
    e.course.timetableSlots.map((s) => ({
      id: s.id,
      courseCode: e.course.code,
      courseTitle: e.course.title,
      faculty: e.course.faculty?.user?.name || "TBA",
      room: s.room,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
      type: s.type,
      color: e.course.color,
    }))
  );

  const assignments = registered.flatMap((e) =>
    e.course.assignments.map((a) => {
      const sub = a.submissions[0] ?? null;
      return {
        id: a.id,
        courseCode: e.course.code,
        courseTitle: e.course.title,
        title: a.title,
        description: a.description,
        dueDate: a.dueDate.toISOString(),
        maxMarks: a.maxMarks,
        weightage: a.weightage,
        submission: sub
          ? {
              id: sub.id,
              fileName: sub.fileName,
              textContent: sub.textContent,
              status: sub.status,
              marks: sub.marks,
              feedback: sub.feedback,
              submittedAt: sub.submittedAt.toISOString(),
            }
          : null,
      };
    })
  );

  const courses = registered.map((e) => ({
    id: e.course.id,
    code: e.course.code,
    title: e.course.title,
    department: e.course.department.code,
    semester: e.course.semester,
    credits: e.course.credits,
    lecture: e.course.lecture,
    tutorial: e.course.tutorial,
    practical: e.course.practical,
    category: e.course.category,
    regulation: e.course.regulation,
    slotCode: e.course.slotCode,
    room: e.course.room,
    color: e.course.color,
    faculty: e.course.faculty?.user?.name || "TBA",
    facultyEmail: e.course.faculty?.user?.email || "",
    syllabus: safeJsonParse<string[]>(e.course.syllabusJson, []),
    outcomes: safeJsonParse<string[]>(e.course.outcomesJson, []),
    materials: e.course.materials,
  }));

  const allCatalog = await prisma.course.findMany({
    include: { department: true, faculty: { include: { user: { select: { name: true } } } } },
    orderBy: { code: "asc" },
  });

  const projects = await prisma.projectRecord.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
  });

  const discrepancies = await prisma.attendanceDiscrepancy.findMany({
    where: { studentId },
    include: { course: { select: { code: true, title: true } } },
    orderBy: { createdAt: "desc" },
  });

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      department: true,
      mentor: { include: { user: { select: { id: true, name: true, email: true, phone: true } } } },
    },
  });

  const mentorMessages = student?.mentor
    ? await prisma.message.findMany({
        where: {
          OR: [
            { fromUserId: student.mentor.user.id, toUserId: session.userId },
            { fromUserId: session.userId, toUserId: student.mentor.user.id },
          ],
        },
        include: { fromUser: { select: { name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      })
    : [];

  return NextResponse.json({
    settings,
    threshold,
    attendance,
    timetable,
    assignments,
    courses,
    allCatalog,
    enrollments: enrollments.map((e) => ({
      id: e.id,
      courseId: e.courseId,
      code: e.course.code,
      title: e.course.title,
      credits: e.course.credits,
      category: e.course.category,
      slotCode: e.course.slotCode,
      status: e.status,
    })),
    projects,
    discrepancies,
    student,
    mentorMessages,
  });
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("submitAssignment"),
    assignmentId: z.string(),
    fileName: z.string().min(1),
    textContent: z.string().optional(),
  }),
  z.object({
    action: z.literal("discrepancy"),
    courseId: z.string(),
    date: z.string(),
    reason: z.string().min(5),
  }),
  z.object({
    action: z.literal("registerCourse"),
    courseId: z.string(),
    mode: z.enum(["REGISTERED", "WISHLIST", "DROPPED"]),
  }),
  z.object({
    action: z.literal("createProject"),
    title: z.string().min(3),
    type: z.enum(["MINI_PROJECT", "CAPSTONE", "INTERNSHIP", "MOOC", "CONFERENCE"]),
    guideName: z.string().min(2),
    organization: z.string().optional(),
  }),
  z.object({
    action: z.literal("messageMentor"),
    subject: z.string().min(2),
    body: z.string().min(3),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId;
  if (!studentId) {
    return NextResponse.json({ error: "Student profile required." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
  }

  const data = parsed.data;
  if (data.action === "submitAssignment") {
    const sub = await prisma.assignmentSubmission.upsert({
      where: { assignmentId_studentId: { assignmentId: data.assignmentId, studentId } },
      create: {
        assignmentId: data.assignmentId,
        studentId,
        fileName: data.fileName,
        fileUrl: "#uploaded-private",
        textContent: data.textContent || "",
        status: "SUBMITTED",
      },
      update: {
        fileName: data.fileName,
        textContent: data.textContent || "",
        status: "SUBMITTED",
        submittedAt: new Date(),
      },
    });
    await logAudit(session.userId, "SUBMIT_ASSIGNMENT", "Assignment", data.assignmentId, data.fileName);
    return NextResponse.json({ submission: sub });
  }

  if (data.action === "discrepancy") {
    const rec = await prisma.attendanceDiscrepancy.create({
      data: { studentId, courseId: data.courseId, date: data.date, reason: data.reason },
    });
    await logAudit(session.userId, "ATTENDANCE_DISCREPANCY", "Course", data.courseId, data.date);
    return NextResponse.json({ discrepancy: rec });
  }

  if (data.action === "registerCourse") {
    const rec = await prisma.enrollment.upsert({
      where: {
        studentId_courseId_semesterCode: {
          studentId,
          courseId: data.courseId,
          semesterCode: "SEM-V",
        },
      },
      create: { studentId, courseId: data.courseId, semesterCode: "SEM-V", status: data.mode },
      update: { status: data.mode },
    });
    await logAudit(session.userId, `COURSE_${data.mode}`, "Course", data.courseId);
    return NextResponse.json({ enrollment: rec });
  }

  if (data.action === "createProject") {
    const rec = await prisma.projectRecord.create({
      data: {
        studentId,
        title: data.title,
        type: data.type,
        guideName: data.guideName,
        organization: data.organization,
        status: "PROPOSED",
      },
    });
    await logAudit(session.userId, "CREATE_PROJECT", "ProjectRecord", rec.id, data.title);
    return NextResponse.json({ project: rec });
  }

  if (data.action === "messageMentor") {
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      include: { mentor: true },
    });
    if (!student?.mentor) {
      return NextResponse.json({ error: "No mentor assigned." }, { status: 400 });
    }
    const msg = await prisma.message.create({
      data: {
        fromUserId: session.userId,
        toUserId: student.mentor.userId,
        subject: data.subject,
        body: data.body,
      },
    });
    return NextResponse.json({ message: msg });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
