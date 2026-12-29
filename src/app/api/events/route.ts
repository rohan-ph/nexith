import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const studentId = session.studentProfileId;
  const events = await prisma.campusEvent.findMany({
    include: {
      registrations: studentId ? { where: { studentId } } : false,
      _count: { select: { registrations: true } },
    },
    orderBy: { date: "asc" },
  });
  const clubs = await prisma.club.findMany({
    include: {
      memberships: studentId ? { where: { studentId } } : false,
      _count: { select: { memberships: true } },
    },
  });
  const proposals = await prisma.eventProposal.findMany({
    where: ["ADMIN", "HOD", "PRINCIPAL", "FACULTY"].includes(session.role)
      ? {}
      : studentId
      ? { studentId }
      : { id: "__none__" },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ events, clubs, proposals });
}

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("registerEvent"), eventId: z.string() }),
  z.object({ action: z.literal("joinClub"), clubId: z.string() }),
  z.object({
    action: z.literal("proposeEvent"),
    title: z.string().min(3),
    category: z.string(),
    proposedDate: z.string(),
    budget: z.number().min(0),
    description: z.string().min(5),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "FACULTY", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "Profile required." }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "registerEvent") {
    const reg = await prisma.eventRegistration.upsert({
      where: { eventId_studentId: { eventId: parsed.data.eventId, studentId } },
      create: { eventId: parsed.data.eventId, studentId, status: "REGISTERED" },
      update: { status: "REGISTERED" },
    });
    await logAudit(session.userId, "EVENT_REGISTER", "CampusEvent", parsed.data.eventId);
    return NextResponse.json({ registration: reg });
  }

  if (parsed.data.action === "joinClub") {
    const mem = await prisma.clubMembership.upsert({
      where: { clubId_studentId: { clubId: parsed.data.clubId, studentId } },
      create: { clubId: parsed.data.clubId, studentId },
      update: {},
    });
    return NextResponse.json({ membership: mem });
  }

  const prop = await prisma.eventProposal.create({
    data: {
      studentId,
      title: parsed.data.title,
      category: parsed.data.category,
      proposedDate: parsed.data.proposedDate,
      budget: parsed.data.budget,
      description: parsed.data.description,
    },
  });
  return NextResponse.json({ proposal: prop });
}
