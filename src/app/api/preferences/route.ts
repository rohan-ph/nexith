import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

const schema = z.object({
  pinnedRoutes: z.array(z.string()).optional(),
  recentRoute: z.string().optional(),
  widgets: z.array(z.string()).optional(),
});

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const prefs = await prisma.dashboardPreference.findUnique({ where: { userId: session.userId } });
  return NextResponse.json({
    pinnedRoutes: safeJsonParse<string[]>(prefs?.pinnedRoutesJson, [
      "/academics/attendance",
      "/academics/timetable",
      "/academics/assignments",
      "/finance",
    ]),
    recentRoutes: safeJsonParse<string[]>(prefs?.recentRoutesJson, []),
    widgets: safeJsonParse<string[]>(prefs?.widgetsJson, []),
  });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  }

  const existing = await prisma.dashboardPreference.findUnique({ where: { userId: session.userId } });
  let recent = safeJsonParse<string[]>(existing?.recentRoutesJson, []);
  if (parsed.data.recentRoute) {
    recent = [parsed.data.recentRoute, ...recent.filter((r) => r !== parsed.data.recentRoute)].slice(0, 6);
  }

  await prisma.dashboardPreference.upsert({
    where: { userId: session.userId },
    create: {
      userId: session.userId,
      pinnedRoutesJson: JSON.stringify(parsed.data.pinnedRoutes ?? ["/academics/attendance", "/academics/timetable"]),
      recentRoutesJson: JSON.stringify(recent),
      widgetsJson: JSON.stringify(parsed.data.widgets ?? []),
    },
    update: {
      ...(parsed.data.pinnedRoutes ? { pinnedRoutesJson: JSON.stringify(parsed.data.pinnedRoutes) } : {}),
      ...(parsed.data.recentRoute ? { recentRoutesJson: JSON.stringify(recent) } : {}),
      ...(parsed.data.widgets ? { widgetsJson: JSON.stringify(parsed.data.widgets) } : {}),
    },
  });

  return NextResponse.json({ ok: true, recentRoutes: recent });
}
