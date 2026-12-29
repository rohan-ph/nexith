"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { KeyRound, Languages, ShieldCheck } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { useApp } from "@/components/AppContext";
import { Badge, Button, Card, CardHeader, Input, PageHeader, Select } from "@/components/ui";

export default function SettingsPage() {
  const { user, lang, setLang } = useApp();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const changePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const out = await res.json();
    if (res.ok) {
      toast.success("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } else toast.error(out.error || "Update failed.");
  };

  return (
    <PortalShell>
      <PageHeader title="Account Settings & Security" subtitle="Language preferences, password management & account protection" />

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Language & Localization" subtitle="Switch between English and Telugu interface labels" action={<Languages className="w-4 h-4 text-[#2563EB]" />} />
          <div className="p-5 space-y-3">
            <Select value={lang} onChange={(e) => setLang(e.target.value as "en" | "te")}>
              <option value="en">English (Default)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </Select>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-xs">
              <p className="font-semibold flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" /> Signed in as {user?.loginId}</p>
              <p className="text-[#64748B] mt-1">Email: {user?.email}</p>
              <Badge tone="blue" className="mt-2">Role: {user?.role}</Badge>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Change Password" subtitle="Minimum 8 characters" action={<KeyRound className="w-4 h-4 text-[#D4A843]" />} />
          <form onSubmit={changePwd} className="p-5 space-y-3">
            <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current Password" required />
            <Input type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password (min 8 chars)" required />
            <Button type="submit">Update Password</Button>
          </form>
        </Card>
      </div>
    </PortalShell>
  );
}
