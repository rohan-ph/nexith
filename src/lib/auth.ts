import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export type Role =
  | "STUDENT"
  | "FACULTY"
  | "HOD"
  | "PRINCIPAL"
  | "ADMIN"
  | "PARENT"
  | "EXAM_CONTROLLER"
  | "ACCOUNTS"
  | "HOSTEL_WARDEN"
  | "MENTOR"
  | "LIBRARIAN"
  | "PLACEMENT_OFFICER";

export interface SessionPayload {
  userId: string;
  loginId: string;
  name: string;
  email: string;
  role: Role;
  studentProfileId?: string | null;
  facultyProfileId?: string | null;
  departmentCode?: string | null;
}

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "mykec_session";
const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "mykec-local-dev-secret-2026-kuppam-engineering-college-secure"
);

export async function createSessionToken(payload: SessionPayload, rememberMe = false) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? "14d" : "24h")
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string, rememberMe = false) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: rememberMe ? 60 * 60 * 24 * 14 : 60 * 60 * 24,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireApiAuth(allowedRoles?: Role[]) {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden: insufficient permissions" }, { status: 403 }),
    };
  }
  return { session, error: null };
}

export async function getAuthorizedStudentProfileId(session: SessionPayload): Promise<string | null> {
  if (session.role === "STUDENT") {
    return session.studentProfileId ?? null;
  }
  if (session.role === "PARENT") {
    const ward = await prisma.studentProfile.findFirst({
      where: { parentUserId: session.userId },
      select: { id: true },
    });
    return ward?.id ?? null;
  }
  return null;
}

export async function logAudit(
  userId: string | null,
  action: string,
  entity: string,
  entityId?: string,
  details?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details,
      },
    });
  } catch {
    // Non-blocking audit logging
  }
}

// Simple in-memory rate limiter for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxAttempts = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function getRoleHomeRoute(role: Role): string {
  switch (role) {
    case "FACULTY":
    case "MENTOR":
      return "/faculty";
    case "HOD":
    case "PRINCIPAL":
    case "ADMIN":
      return "/admin";
    case "PARENT":
      return "/parent";
    case "EXAM_CONTROLLER":
      return "/examinations";
    case "ACCOUNTS":
      return "/finance";
    case "HOSTEL_WARDEN":
      return "/hostel";
    case "LIBRARIAN":
      return "/library";
    case "PLACEMENT_OFFICER":
      return "/placements";
    default:
      return "/";
  }
}
