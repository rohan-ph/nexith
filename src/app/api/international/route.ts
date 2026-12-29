import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth(["STUDENT", "HOD", "PRINCIPAL", "ADMIN"]);
  if (error || !session) return error;

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const isStaff = ["HOD", "PRINCIPAL", "ADMIN"].includes(session.role);
  const studentId = await getAuthorizedStudentProfileId(session);

  const requests = await prisma.internationalRequest.findMany({
    where: isStaff ? {} : studentId ? { studentId } : { id: "__none__" },
    include: { student: { select: { regNo: true, user: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ enabled: settings?.irModuleEnabled ?? true, requests });
}

const schema = z.object({
  type: z.enum(["SEMESTER_ABROAD", "INTL_INTERNSHIP", "EXCHANGE", "CREDIT_TRANSFER", "INBOUND", "OUTBOUND"]),
  country: z.string().min(2),
  university: z.string().min(2),
  program: z.string().min(3),
  remarks: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "Student profile required." }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const rec = await prisma.internationalRequest.create({ data: { studentId, ...parsed.data } });
  await logAudit(session.userId, "IR_APPLICATION", "InternationalRequest", rec.id, parsed.data.university);
  return NextResponse.json({ request: rec });
}
