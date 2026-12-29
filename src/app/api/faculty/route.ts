import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth(["FACULTY", "MENTOR", "HOD", "PRINCIPAL", "ADMIN"]);
  if (error || !session) return error;

  const courses = await prisma.course.findMany({
    include: {
      department: true,
      faculty: { include: { user: { select: { name: true } } } },
      enrollments: {
        where: { status: "REGISTERED" },
        include: {
          student: { include: { user: { select: { name: true, email: true } } } },
          attendance: true,
        },
      },
      assignments: {
        include: {
          submissions: {
            include: { student: { select: { regNo: true, user: { select: { name: true } } } } },
          },
        },
        orderBy: { dueDate: "desc" },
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

  const mentees = await prisma.studentProfile.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true } },
      department: { select: { code: true } },
      hostelLeaves: { where: { mentorStatus: "PENDING" } },
    },
    take: 20,
  });

  return NextResponse.json({ courses, discrepancies, mentees });
}

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("markAttendance"),
    courseId: z.string(),
    date: z.string(),
    slotLabel: z.string().default("09:15-10:15"),
    records: z.array(z.object({ enrollmentId: z.string(), status: z.enum(["PRESENT", "ABSENT", "OD", "MEDICAL"]) })),
  }),
  z.object({
    action: z.literal("createAssignment"),
    courseId: z.string(),
    title: z.string().min(3),
    description: z.string().min(5),
    dueDate: z.string(),
    maxMarks: z.number().int().min(1).max(100),
  }),
  z.object({
    action: z.literal("evaluateSubmission"),
    submissionId: z.string(),
    marks: z.number().min(0).max(100),
    feedback: z.string().optional(),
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
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["FACULTY", "MENTOR", "HOD", "PRINCIPAL", "ADMIN"]);
  if (error || !session) return error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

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
    await logAudit(session.userId, "MARK_ATTENDANCE", "Course", d.courseId, `${d.date} (${d.records.length} students)`);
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
      },
    });
    await logAudit(session.userId, "CREATE_ASSIGNMENT", "Assignment", asg.id, d.title);
    return NextResponse.json({ assignment: asg });
  }

  if (d.action === "evaluateSubmission") {
    const sub = await prisma.assignmentSubmission.update({
      where: { id: d.submissionId },
      data: { marks: d.marks, feedback: d.feedback, status: "EVALUATED" },
    });
    return NextResponse.json({ submission: sub });
  }

  if (d.action === "publishAnnouncement") {
    const ann = await prisma.announcement.create({
      data: { title: d.title, content: d.content, category: d.category, createdById: session.userId },
    });
    await logAudit(session.userId, "PUBLISH_ANNOUNCEMENT", "Announcement", ann.id, d.title);
    return NextResponse.json({ announcement: ann });
  }

  const disc = await prisma.attendanceDiscrepancy.update({
    where: { id: d.id },
    data: { status: d.status, resolution: d.resolution || `Marked ${d.status} by ${session.name}` },
  });
  return NextResponse.json({ discrepancy: disc });
}
