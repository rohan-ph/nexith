import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      loginId: true,
      email: true,
      name: true,
      role: true,
      phone: true,
      language: true,
      mfaEnabled: true,
      backupCodes: true,
      lastLoginAt: true,
      loginHistory: { orderBy: { createdAt: "desc" }, take: 8 },
      preferences: true,
      studentProfile: {
        include: {
          department: true,
          mentor: { include: { user: { select: { name: true, email: true, phone: true } } } },
        },
      },
      facultyProfile: { include: { department: true } },
    },
  });

  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const unreadNotifications = await prisma.notification.count({
    where: { userId: session.userId, read: false },
  });

  return NextResponse.json({ user, settings, unreadNotifications });
}

const patchSchema = z.object({
  language: z.enum(["en", "te"]).optional(),
  phone: z.string().min(6).max(20).optional(),
  mfaEnabled: z.boolean().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
});

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.language) data.language = parsed.data.language;
  if (parsed.data.phone) data.phone = parsed.data.phone;
  if (typeof parsed.data.mfaEnabled === "boolean") data.mfaEnabled = parsed.data.mfaEnabled;

  if (parsed.data.newPassword) {
    const dbUser = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!dbUser || !parsed.data.currentPassword) {
      return NextResponse.json({ error: "Current password is required." }, { status: 400 });
    }
    const ok = await bcrypt.compare(parsed.data.currentPassword, dbUser.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    data.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await logAudit(session.userId, "PASSWORD_CHANGE", "User", session.userId);
  }

  await prisma.user.update({ where: { id: session.userId }, data });
  return NextResponse.json({ ok: true });
}
