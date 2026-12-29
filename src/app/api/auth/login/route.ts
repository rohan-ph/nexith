import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  createSessionToken,
  getRoleHomeRoute,
  logAudit,
  Role,
  setSessionCookie,
} from "@/lib/auth";

const loginSchema = z.object({
  loginId: z.string().min(2, "Enter your Registration Number or Employee ID"),
  password: z.string().min(4, "Password is required"),
  role: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    if (!checkRateLimit(`login:${ip}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login input" },
        { status: 400 }
      );
    }

    const { loginId, password, role, rememberMe } = parsed.data;
    const normalized = loginId.trim();

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { loginId: normalized },
          { email: normalized.toLowerCase() },
        ],
      },
      include: {
        studentProfile: { include: { department: true } },
        facultyProfile: { include: { department: true } },
      },
    });

    if (!user || !user.active || !["STUDENT", "FACULTY", "PARENT"].includes(user.role)) {
      return NextResponse.json(
        { error: "Only Student, Faculty, and Parent accounts are enabled on this portal." },
        { status: 401 }
      );
    }

    if (role && role !== "ANY" && user.role !== role) {
      return NextResponse.json(
        { error: `This ID belongs to the ${user.role} portal, not ${role}.` },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      await prisma.loginHistory.create({
        data: {
          userId: user.id,
          ipAddress: ip,
          userAgent: req.headers.get("user-agent")?.slice(0, 120) || "Web",
          status: "FAILED",
        },
      });
      return NextResponse.json({ error: "Invalid password. Please try again." }, { status: 401 });
    }

    const sessionPayload = {
      userId: user.id,
      loginId: user.loginId,
      name: user.name,
      email: user.email,
      role: user.role as Role,
      studentProfileId: user.studentProfile?.id ?? null,
      facultyProfileId: user.facultyProfile?.id ?? null,
      departmentCode:
        user.studentProfile?.department?.code ??
        user.facultyProfile?.department?.code ??
        null,
    };

    const token = await createSessionToken(sessionPayload, Boolean(rememberMe));
    await setSessionCookie(token, Boolean(rememberMe));

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    await prisma.loginHistory.create({
      data: {
        userId: user.id,
        ipAddress: ip,
        userAgent: req.headers.get("user-agent")?.slice(0, 120) || "Web",
        status: "SUCCESS",
      },
    });
    await logAudit(user.id, "LOGIN", "User", user.id, `Signed in as ${user.role}`);

    return NextResponse.json({
      user: sessionPayload,
      redirectTo: getRoleHomeRoute(sessionPayload.role),
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication service error." }, { status: 500 });
  }
}
