import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth(["STUDENT", "HOSTEL_WARDEN", "MENTOR", "ADMIN", "PRINCIPAL", "PARENT"]);
  if (error || !session) return error;

  const isApprover = ["HOSTEL_WARDEN", "MENTOR", "ADMIN", "PRINCIPAL"].includes(session.role);
  const studentId = await getAuthorizedStudentProfileId(session);

  const menu = await prisma.messMenu.findMany();
  const leaves = await prisma.hostelLeaveRequest.findMany({
    where: isApprover ? {} : studentId ? { studentId } : { id: "__none__" },
    include: { student: { select: { regNo: true, hostelBlock: true, roomNo: true, user: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  const complaints = await prisma.hostelComplaint.findMany({
    where: isApprover ? {} : studentId ? { studentId } : { id: "__none__" },
    include: { student: { select: { regNo: true, roomNo: true, user: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  const messChanges = await prisma.messChangeRequest.findMany({
    where: isApprover ? {} : studentId ? { studentId } : { id: "__none__" },
    orderBy: { createdAt: "desc" },
  });
  const student = studentId
    ? await prisma.studentProfile.findUnique({
        where: { id: studentId },
        select: { isHosteller: true, hostelBlock: true, roomNo: true, messName: true, mentor: { include: { user: { select: { name: true, phone: true } } } } },
      })
    : null;

  return NextResponse.json({ student, menu, leaves, complaints, messChanges });
}

const postSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("applyLeave"),
    leaveType: z.enum(["WEEKEND_OUTING", "HOME_LEAVE", "EMERGENCY", "MEDICAL"]),
    visitingPlace: z.string().min(2),
    fromDate: z.string(),
    fromTime: z.string(),
    toDate: z.string(),
    toTime: z.string(),
    reason: z.string().min(4),
  }),
  z.object({
    action: z.literal("complaint"),
    type: z.enum(["MESS", "ELECTRICAL", "PLUMBING", "WIFI", "CARPENTRY", "HOUSEKEEPING"]),
    summary: z.string().min(5),
  }),
  z.object({
    action: z.literal("messChange"),
    requestedMess: z.string().min(2),
    reason: z.string().min(4),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "Student profile missing." }, { status: 400 });

  const body = await req.json();
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "applyLeave") {
    const leave = await prisma.hostelLeaveRequest.create({
      data: {
        studentId,
        leaveType: parsed.data.leaveType,
        visitingPlace: parsed.data.visitingPlace,
        fromDate: parsed.data.fromDate,
        fromTime: parsed.data.fromTime,
        toDate: parsed.data.toDate,
        toTime: parsed.data.toTime,
        reason: parsed.data.reason,
      },
    });
    await logAudit(session.userId, "HOSTEL_LEAVE_APPLIED", "HostelLeaveRequest", leave.id);
    return NextResponse.json({ leave });
  }

  if (parsed.data.action === "complaint") {
    const complaint = await prisma.hostelComplaint.create({
      data: { studentId, type: parsed.data.type, summary: parsed.data.summary },
    });
    return NextResponse.json({ complaint });
  }

  const student = await prisma.studentProfile.findUnique({ where: { id: studentId }, select: { messName: true } });
  const mc = await prisma.messChangeRequest.create({
    data: {
      studentId,
      currentMess: student?.messName || "South Indian Mess - Hall 1",
      requestedMess: parsed.data.requestedMess,
      reason: parsed.data.reason,
    },
  });
  return NextResponse.json({ messChange: mc });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireApiAuth(["MENTOR", "HOSTEL_WARDEN", "ADMIN", "PRINCIPAL"]);
  if (error || !session) return error;

  const { action, id, decision, remarks } = await req.json();

  if (action === "mentorReview") {
    const updated = await prisma.hostelLeaveRequest.update({
      where: { id: String(id) },
      data: {
        mentorStatus: decision,
        status: decision === "APPROVED" ? "MENTOR_APPROVED" : "REJECTED",
        remarks: remarks || undefined,
      },
    });
    await logAudit(session.userId, `LEAVE_MENTOR_${decision}`, "HostelLeaveRequest", updated.id);
    return NextResponse.json({ leave: updated });
  }

  if (action === "wardenReview") {
    const isApproved = decision === "APPROVED";
    const qrToken = isApproved ? `KEC-PASS-${crypto.randomBytes(6).toString("hex").toUpperCase()}` : null;
    const qrExpiresAt = isApproved ? new Date(Date.now() + 3 * 24 * 3600 * 1000) : null;
    const updated = await prisma.hostelLeaveRequest.update({
      where: { id: String(id) },
      data: {
        wardenStatus: decision,
        status: isApproved ? "APPROVED" : decision === "REVOKED" ? "REVOKED" : "REJECTED",
        qrToken,
        qrExpiresAt,
        remarks: remarks || undefined,
      },
    });
    await logAudit(session.userId, `LEAVE_WARDEN_${decision}`, "HostelLeaveRequest", updated.id);
    return NextResponse.json({ leave: updated });
  }

  if (action === "resolveComplaint") {
    const updated = await prisma.hostelComplaint.update({
      where: { id: String(id) },
      data: { status: "RESOLVED", resolution: remarks || "Resolved by hostel maintenance team." },
    });
    return NextResponse.json({ complaint: updated });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
