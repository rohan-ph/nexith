"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PortalShell } from "@/components/PortalShell";
import { StudentDashboard } from "@/components/StudentDashboard";
import { useApp } from "@/components/AppContext";

export default function HomePage() {
  const { user, loading } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;
    if (user.role === "FACULTY") router.replace("/faculty");
    else if (user.role === "PARENT") router.replace("/parent");
  }, [loading, user, router]);

  return (
    <PortalShell>
      {user?.role === "STUDENT" ? <StudentDashboard /> : null}
    </PortalShell>
  );
}
