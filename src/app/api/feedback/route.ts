import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth(["STUDENT", "HOD", "PRINCIPAL", "ADMIN"]);
  if (error || !session) return error;

  const isAdmin = ["HOD", "PRINCIPAL", "ADMIN"].includes(session.role);
  const studentId = await getAuthorizedStudentProfileId(session);

  // Strictly protect anonymous feedback from exposing student identity!
  const items = await prisma.feedbackSubmission.findMany({
    where: isAdmin ? {} : { OR: [{ studentId: studentId || "__none__" }, { isAnonymous: true }] },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      category: true,
      targetName: true,
      rating: true,
      comments: true,
      isAnonymous: true,
      semesterCode: true,
      status: true,
      createdAt: true,
      // Explicitly omit studentId for privacy
    },
  });

  const avgRating = items.length ? Number((items.reduce((s, i) => s + i.rating, 0) / items.length).toFixed(1)) : 0;
  return NextResponse.json({ items, avgRating, total: items.length });
}

const schema = z.object({
  category: z.enum(["FACULTY", "COURSE", "INFRASTRUCTURE", "HOSTEL", "MESS", "HEALTH_CENTRE", "GENERAL"]),
  targetName: z.string().min(2),
  rating: z.number().int().min(1).max(5),
  comments: z.string().min(5),
  isAnonymous: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "ADMIN"]);
  if (error || !session) return error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const anonHash = parsed.data.isAnonymous
    ? crypto.createHash("sha256").update(`${session.userId}:${parsed.data.category}:${parsed.data.targetName}:${Date.now()}`).digest("hex")
    : null;

  const created = await prisma.feedbackSubmission.create({
    data: {
      studentId: parsed.data.isAnonymous ? null : session.studentProfileId ?? null,
      anonHash,
      category: parsed.data.category,
      targetName: parsed.data.targetName,
      rating: parsed.data.rating,
      comments: parsed.data.comments,
      isAnonymous: parsed.data.isAnonymous,
    },
    select: {
      id: true,
      category: true,
      targetName: true,
      rating: true,
      isAnonymous: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ item: created });
}
