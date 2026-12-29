import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const { session, error } = await requireApiAuth(["STUDENT", "PLACEMENT_OFFICER", "HOD", "PRINCIPAL", "ADMIN"]);
  if (error || !session) return error;

  const isOfficer = ["PLACEMENT_OFFICER", "HOD", "PRINCIPAL", "ADMIN"].includes(session.role);
  const studentId = await getAuthorizedStudentProfileId(session);

  const student = studentId
    ? await prisma.studentProfile.findUnique({
        where: { id: studentId },
        select: { id: true, regNo: true, cgpa: true, skills: true, resumeUrl: true, department: { select: { code: true } } },
      })
    : null;

  const drives = await prisma.placementDrive.findMany({
    include: {
      apps: isOfficer
        ? { include: { student: { select: { regNo: true, cgpa: true, user: { select: { name: true } } } } } }
        : studentId
        ? { where: { studentId } }
        : false,
      _count: { select: { apps: true } },
    },
    orderBy: { deadline: "asc" },
  });

  const stats = {
    totalDrives: drives.length,
    openDrives: drives.filter((d) => d.status === "OPEN").length,
    totalApps: await prisma.placementApplication.count(),
    avgPackage: "₹7.2 LPA",
  };

  return NextResponse.json({
    student,
    drives: drives.map((d) => ({ ...d, branches: safeJsonParse<string[]>(d.branchesJson, []) })),
    stats,
  });
}

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("apply"), driveId: z.string(), resumeUrl: z.string().optional() }),
  z.object({
    action: z.literal("createDrive"),
    company: z.string().min(2),
    role: z.string().min(2),
    ctc: z.string().min(2),
    location: z.string().min(2),
    deadline: z.string(),
    minCgpa: z.number().min(0).max(10),
    description: z.string().min(5),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "PLACEMENT_OFFICER", "ADMIN"]);
  if (error || !session) return error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "createDrive") {
    if (!["PLACEMENT_OFFICER", "ADMIN"].includes(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const drive = await prisma.placementDrive.create({
      data: {
        company: parsed.data.company,
        role: parsed.data.role,
        ctc: parsed.data.ctc,
        location: parsed.data.location,
        deadline: parsed.data.deadline,
        minCgpa: parsed.data.minCgpa,
        description: parsed.data.description,
      },
    });
    await logAudit(session.userId, "CREATE_DRIVE", "PlacementDrive", drive.id, drive.company);
    return NextResponse.json({ drive });
  }

  const studentId = session.studentProfileId;
  if (!studentId) return NextResponse.json({ error: "Student profile required." }, { status: 400 });

  const student = await prisma.studentProfile.findUnique({ where: { id: studentId }, select: { cgpa: true } });
  const drive = await prisma.placementDrive.findUnique({ where: { id: parsed.data.driveId } });
  if (!drive || !student) return NextResponse.json({ error: "Drive not found." }, { status: 404 });
  if (student.cgpa < drive.minCgpa) {
    return NextResponse.json({ error: `Minimum CGPA required is ${drive.minCgpa}.` }, { status: 400 });
  }

  const app = await prisma.placementApplication.upsert({
    where: { driveId_studentId: { driveId: drive.id, studentId } },
    create: { driveId: drive.id, studentId, resumeUrl: parsed.data.resumeUrl || "#resume-uploaded" },
    update: {},
  });
  await logAudit(session.userId, "PLACEMENT_APPLY", "PlacementDrive", drive.id, drive.company);
  return NextResponse.json({ application: app });
}
