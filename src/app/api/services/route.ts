import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  let studentId = await getAuthorizedStudentProfileId(session);
  const isStaff = ["ADMIN", "HOD", "PRINCIPAL", "MENTOR"].includes(session.role);
  if (!studentId && isStaff) {
    const first = await prisma.studentProfile.findFirst({ select: { id: true } });
    studentId = first?.id ?? null;
  }

  const routes = await prisma.transportRoute.findMany({ orderBy: { routeNo: "asc" } });
  const requests = await prisma.serviceRequest.findMany({
    where: isStaff ? {} : studentId ? { studentId } : { id: "__none__" },
    include: { student: { select: { regNo: true, user: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  const student = studentId
    ? await prisma.studentProfile.findUnique({
        where: { id: studentId },
        include: {
          user: { select: { name: true, email: true, phone: true } },
          department: true,
          mentor: { include: { user: { select: { name: true, email: true, phone: true } } } },
          admissionDocs: { orderBy: { uploadedAt: "desc" } },
          achievements: { orderBy: { date: "desc" } },
        },
      })
    : null;

  return NextResponse.json({
    student,
    requests,
    transportRoutes: routes.map((r) => ({ ...r, stops: safeJsonParse<string[]>(r.stopsJson, []) })),
  });
}

const createSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("createRequest"),
    category: z.string(),
    purpose: z.string().min(2),
    description: z.string().min(5),
  }),
  z.object({
    action: z.literal("uploadDoc"),
    docType: z.string(),
    fileName: z.string().min(1),
  }),
  z.object({
    action: z.literal("addAchievement"),
    title: z.string().min(3),
    category: z.string(),
    issuer: z.string().min(2),
    date: z.string(),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "Student profile missing." }, { status: 400 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "createRequest") {
    const deptMap: Record<string, string> = {
      BONAFIDE: "Academic Section",
      TRANSCRIPT: "Controller of Examinations",
      NOC: "Department HOD",
      INTERNSHIP_PERM: "Department HOD",
      SCHOLARSHIP: "Scholarship Cell",
      TRANSPORT: "Transport Office",
      FACILITY: "Campus Facilities",
      LATE_HOUR: "Hostel / Lab Office",
      GRIEVANCE: "Grievance Cell",
      HELPDESK: "IT & ERP Support",
    };
    const appId = `KEC-SVC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const reqRec = await prisma.serviceRequest.create({
      data: {
        applicationId: appId,
        studentId,
        category: parsed.data.category,
        purpose: parsed.data.purpose,
        description: parsed.data.description,
        assignedDept: deptMap[parsed.data.category] || "Academic Section",
        currentStage: "Initial Verification",
        status: "SUBMITTED",
      },
    });
    await logAudit(session.userId, "SERVICE_REQUEST_CREATED", "ServiceRequest", reqRec.id, appId);
    return NextResponse.json({ request: reqRec });
  }

  if (parsed.data.action === "uploadDoc") {
    const doc = await prisma.admissionDocument.create({
      data: {
        studentId,
        docType: parsed.data.docType,
        fileName: parsed.data.fileName,
        fileUrl: "#private-storage",
        status: "PENDING",
      },
    });
    return NextResponse.json({ document: doc });
  }

  const ach = await prisma.achievement.create({
    data: {
      studentId,
      title: parsed.data.title,
      category: parsed.data.category,
      issuer: parsed.data.issuer,
      date: parsed.data.date,
    },
  });
  return NextResponse.json({ achievement: ach });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireApiAuth(["ADMIN", "HOD", "PRINCIPAL", "MENTOR"]);
  if (error || !session) return error;

  const { id, status, remarks } = await req.json();
  const updated = await prisma.serviceRequest.update({
    where: { id: String(id) },
    data: {
      status: String(status),
      currentStage: status === "APPROVED" || status === "COMPLETED" ? "Completed" : status === "REJECTED" ? "Closed - Rejected" : "Under Review",
      remarks: remarks ? String(remarks) : undefined,
    },
  });
  await logAudit(session.userId, `SERVICE_${status}`, "ServiceRequest", updated.id);
  return NextResponse.json({ request: updated });
}
