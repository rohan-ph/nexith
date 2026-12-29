"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useApp } from "@/components/AppContext";
import { Badge, Button, Card, PageHeader, Skeleton } from "@/components/ui";
import { formatTimeAgo } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function NotificationsPage() {
  const { refreshSession } = useApp();
  const [items, setItems] = useState<any[] | null>(null);

  const load = () =>
    fetch("/api/notifications", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setItems(d.notifications || []));

  useEffect(() => { load(); }, []);

  const markAll = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    await load();
    refreshSession();
  };

  const markOne = async (id: string) => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
    refreshSession();
  };

  if (!items) return <PortalShell><Skeleton className="h-64 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="Notification Centre"
        subtitle="Attendance alerts, assignment reminders, hostel passes & fee updates"
        action={<Button variant="outline" size="sm" onClick={markAll}><CheckCheck className="w-3.5 h-3.5" /> Mark All Read</Button>}
      />

      <Card className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
        {items.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#64748B]">No notifications yet.</div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-wrap items-start justify-between gap-3 ${!n.read ? "bg-blue-50/40 dark:bg-blue-950/20" : ""}`}
            >
              <div className="flex items-start gap-3">
                <Bell className={`w-4 h-4 mt-0.5 ${!n.read ? "text-[#2563EB]" : "text-[#94A3B8]"}`} />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">{n.title}</p>
                    <Badge tone={n.category === "FINANCE" ? "warning" : n.category === "HOSTEL" ? "success" : "blue"}>{n.category}</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{n.body}</p>
                  <p className="text-[11px] text-[#94A3B8] mt-1">{formatTimeAgo(n.createdAt)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {n.link && <Link href={n.link}><Button size="sm" variant="outline">Open</Button></Link>}
                {!n.read && <Button size="sm" variant="ghost" onClick={() => markOne(n.id)}>Mark Read</Button>}
              </div>
            </div>
          ))
        )}
      </Card>
    </PortalShell>
  );
}
