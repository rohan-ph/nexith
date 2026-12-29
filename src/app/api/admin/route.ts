import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth(["ADMIN", "PRINCIPAL", "HOD"]);
  if (error || !session) return error;

  const [
    totalStudents,
    totalFaculty,
    totalCourses,
    totalDepartments,
    pendingServices,
    pendingLeaves,
    feeItems,
    settings,
    departments,
    users,
    courses,
    auditLogs,
  ] = await Promise.all([
    prisma.studentProfile.count(),
    prisma.facultyProfile.count(),
    prisma.course.count(),
    prisma.department.count(),
    prisma.serviceRequest.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.hostelLeaveRequest.count({ where: { status: { in: ["SUBMITTED", "MENTOR_APPROVED"] } } }),
    prisma.feeItem.findMany({ select: { amount: true, paidAmount: true } }),
    prisma.systemSetting.findUnique({ where: { id: "default" } }),
    prisma.department.findMany({
      include: { _count: { select: { students: true, faculty: true, courses: true } } },
      orderBy: { code: "asc" },
    }),
    prisma.user.findMany({
      select: {
        id: true,
        loginId: true,
        name: true,
        email: true,
        role: true,
        active: true,
        lastLoginAt: true,
        studentProfile: { select: { regNo: true, cgpa: true, department: { select: { code: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.course.findMany({
      include: { department: { select: { code: true } }, _count: { select: { enrollments: true } } },
      orderBy: { code: "asc" },
    }),
    prisma.auditLog.findMany({
      include: { user: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const totalFeesBilled = feeItems.reduce((s, f) => s + f.amount, 0);
  const totalFeesCollected = feeItems.reduce((s, f) => s + f.paidAmount, 0);

  return NextResponse.json({
    metrics: {
      totalStudents,
      totalFaculty,
      totalCourses,
      totalDepartments,
      pendingServices,
      pendingLeaves,
      totalFeesBilled,
      totalFeesCollected,
      collectionRate: totalFeesBilled ? Number(((totalFeesCollected / totalFeesBilled) * 100).toFixed(1)) : 0,
    },
    settings,
    departments,
    users,
    courses,
    auditLogs,
  });
}

const patchSettingsSchema = z.object({
  action: z.literal("updateSettings"),
  attendanceThreshold: z.number().int().min(50).max(95),
  currentSemester: z.string().min(2),
  currentAcademicYear: z.string().min(4),
  regulation: z.string().min(2),
  irModuleEnabled: z.boolean(),
  walletEnabled: z.boolean(),
  aiAssistantEnabled: z.boolean(),
});

const toggleUserSchema = z.object({
  action: z.literal("toggleUser"),
  userId: z.string(),
  active: z.boolean(),
});

const createUserSchema = z.object({
  action: z.literal("createUser"),
  loginId: z.string().min(3),
  name: z.string().min(2),
  email: z.string().email(),
  role: z.string(),
  departmentId: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireApiAuth(["ADMIN", "PRINCIPAL"]);
  if (error || !session) return error;

  const body = await req.json();
  if (body.action === "updateSettings") {
    const parsed = patchSettingsSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    const { action: _, ...data } = parsed.data;
    const settings = await prisma.systemSetting.update({ where: { id: "default" }, data });
    await logAudit(session.userId, "UPDATE_SETTINGS", "SystemSetting", "default", JSON.stringify(data));
    return NextResponse.json({ settings });
  }

  const parsed = toggleUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const updated = await prisma.user.update({
    where: { id: parsed.data.userId },
    data: { active: parsed.data.active },
    select: { id: true, active: true },
  });
  await logAudit(session.userId, "USER_STATUS_CHANGE", "User", updated.id, `active=${updated.active}`);
  return NextResponse.json({ user: updated });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["ADMIN"]);
  if (error || !session) return error;

  const body = await req.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const passwordHash = await bcrypt.hash("Password@123", 10);
  const user = await prisma.user.create({
    data: {
      loginId: parsed.data.loginId,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: parsed.data.role,
      passwordHash,
    },
  });

  if (parsed.data.role === "STUDENT") {
    const dept = parsed.data.departmentId
      ? await prisma.department.findUnique({ where: { id: parsed.data.departmentId } })
      : await prisma.department.findFirst();
    if (dept) {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
          regNo: parsed.data.loginId,
          departmentId: dept.id,
          cgpa: 0,
        },
      });
    }
  }

  await logAudit(session.userId, "CREATE_USER", "User", user.id, `${user.loginId} (${user.role})`);
  return NextResponse.json({ user: { id: user.id, loginId: user.loginId, name: user.name, role: user.role } });
}
