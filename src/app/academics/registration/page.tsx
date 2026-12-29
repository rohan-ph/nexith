"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bookmark, Check, Trash2 } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, PageHeader, Skeleton } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function RegistrationPage() {
  const [data, setData] = useState<any>(null);

  const load = () =>
    fetch("/api/academics", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);

  useEffect(() => {
    load();
  }, []);

  const act = async (courseId: string, mode: "REGISTERED" | "WISHLIST" | "DROPPED") => {
    const res = await fetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "registerCourse", courseId, mode }),
    });
    if (res.ok) {
      toast.success(`Course updated to ${mode}`);
      load();
    } else {
      const err = await res.json();
      toast.error(err.error || "Update failed");
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const catalog: any[] = data.allCatalog || [];
  const enrollMap = new Map<string, string>();
  for (const e of data.enrollments || []) enrollMap.set(e.courseId, e.status);

  const totalCredits = (data.enrollments || [])
    .filter((e: any) => e.status === "REGISTERED")
    .reduce((s: number, e: any) => s + e.credits, 0);

  return (
    <PortalShell>
      <PageHeader
        title="Course Registration & Wishlist"
        subtitle={`Add, drop, or wishlist electives for ${data.settings?.currentSemester || "SEM-V"} · Registered credits: ${totalCredits}`}
      />

      <Card>
        <CardHeader title="Available Courses" subtitle="Manage your semester enrollment and elective wishlist" />
        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {catalog.map((c) => {
            const status = enrollMap.get(c.id);
            return (
              <div key={c.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#102A56] dark:text-blue-300">{c.code}</span>
                    <Badge tone={c.category === "Core" ? "blue" : "gold"}>{c.category}</Badge>
                    {status && (
                      <Badge tone={status === "REGISTERED" ? "success" : status === "WISHLIST" ? "warning" : "danger"}>
                        {status}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">{c.title}</p>
                  <p className="text-xs text-[#64748B]">{c.credits} credits · Slot {c.slotCode} · {c.room}</p>
                </div>
                <div className="flex items-center gap-2">
                  {status !== "REGISTERED" && (
                    <Button size="sm" onClick={() => act(c.id, "REGISTERED")}>
                      <Check className="w-3.5 h-3.5" /> Register
                    </Button>
                  )}
                  {status !== "WISHLIST" && status !== "REGISTERED" && (
                    <Button size="sm" variant="outline" onClick={() => act(c.id, "WISHLIST")}>
                      <Bookmark className="w-3.5 h-3.5" /> Wishlist
                    </Button>
                  )}
                  {status === "REGISTERED" && c.category !== "Core" && (
                    <Button size="sm" variant="danger" onClick={() => act(c.id, "DROPPED")}>
                      <Trash2 className="w-3.5 h-3.5" /> Drop
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </PortalShell>
  );
}
