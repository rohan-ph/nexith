import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  let studentId = await getAuthorizedStudentProfileId(session);
  if (!studentId && ["FACULTY", "EXAM_CONTROLLER", "HOD", "PRINCIPAL", "ADMIN"].includes(session.role)) {
    const first = await prisma.studentProfile.findFirst({ select: { id: true } });
    studentId = first?.id ?? null;
  }

  const schedules = await prisma.examSchedule.findMany({
    include: { course: { select: { id: true, code: true, title: true, credits: true, category: true } } },
    orderBy: { date: "asc" },
  });

  const allCourses = await prisma.course.findMany({
    select: { id: true, code: true, title: true, credits: true },
    orderBy: { code: "asc" },
  });

  if (!studentId) {
    return NextResponse.json({ schedules, results: [], sgpaHistory: [], registrations: [], revaluations: [], allCourses });
  }

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: { user: { select: { name: true } }, department: true },
  });

  const results = await prisma.examResult.findMany({
    where: { studentId },
    include: { course: { select: { code: true, title: true, category: true } } },
    orderBy: [{ semesterCode: "asc" }],
  });

  const semMap = new Map<string, { credits: number; points: number; courses: number }>();
  for (const r of results) {
    const cur = semMap.get(r.semesterCode) || { credits: 0, points: 0, courses: 0 };
    cur.credits += r.credits;
    cur.points += r.gradePoint * r.credits;
    cur.courses += 1;
    semMap.set(r.semesterCode, cur);
  }
  const semOrder = ["SEM-I", "SEM-II", "SEM-III", "SEM-IV", "SEM-V", "SEM-VI"];
  let cumPts = 0;
  let cumCred = 0;
  const sgpaHistory = semOrder
    .filter((s) => semMap.has(s))
    .map((semester) => {
      const d = semMap.get(semester)!;
      cumPts += d.points;
      cumCred += d.credits;
      return {
        semester,
        sgpa: Number((d.points / Math.max(1, d.credits)).toFixed(2)),
        cgpa: Number((cumPts / Math.max(1, cumCred)).toFixed(2)),
        credits: d.credits,
      };
    });

  const registrations = await prisma.examRegistration.findMany({
    where: { studentId },
    include: { course: { select: { code: true, title: true } } },
    orderBy: { createdAt: "desc" },
  });

  const revaluations = await prisma.revaluationRequest.findMany({
    where: { studentId },
    include: { course: { select: { code: true, title: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    student,
    schedules,
    allCourses,
    results: results.map((r) => ({
      ...r,
      weightage: safeJsonParse<{ label: string; weight: string; obtained: number; max: number }[]>(r.weightageJson, []),
    })),
    sgpaHistory,
    registrations,
    revaluations,
  });
}

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("registerExam"),
    courseId: z.string(),
    examType: z.enum(["REGULAR", "ARREAR", "SUPPLEMENTARY", "MAKEUP"]),
  }),
  z.object({
    action: z.literal("revaluation"),
    courseId: z.string(),
    reqType: z.enum(["REVALUATION", "SCRIPT_VIEW"]),
    reason: z.string().min(5),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "EXAM_CONTROLLER", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "No student record." }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "registerExam") {
    const fee = parsed.data.examType === "REGULAR" ? 500 : parsed.data.examType === "MAKEUP" ? 1000 : 750;
    const reg = await prisma.examRegistration.create({
      data: { studentId, courseId: parsed.data.courseId, examType: parsed.data.examType, feeAmount: fee },
    });
    await logAudit(session.userId, "EXAM_REGISTRATION", "ExamRegistration", reg.id, parsed.data.examType);
    return NextResponse.json({ registration: reg });
  }

  const rev = await prisma.revaluationRequest.create({
    data: {
      studentId,
      courseId: parsed.data.courseId,
      reqType: parsed.data.reqType,
      reason: parsed.data.reason,
    },
  });
  await logAudit(session.userId, "REVALUATION_REQUEST", "RevaluationRequest", rev.id, parsed.data.reqType);
  return NextResponse.json({ revaluation: rev });
}
