"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, Download, ShieldCheck, UserPlus, Users, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, Input, Modal, PageHeader, Select, Skeleton, StatCard, Tabs } from "@/components/ui";
import { formatDateShort, formatINR } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/constants";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("overview");
  const [settingsForm, setSettingsForm] = useState<any>(null);
  const [userOpen, setUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({ loginId: "", name: "", email: "", role: "STUDENT" });

  const load = () =>
    fetch("/api/admin", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setSettingsForm(d.settings);
      });

  useEffect(() => { load(); }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "updateSettings",
        attendanceThreshold: Number(settingsForm.attendanceThreshold),
        currentSemester: settingsForm.currentSemester,
        currentAcademicYear: settingsForm.currentAcademicYear,
        regulation: settingsForm.regulation,
        irModuleEnabled: Boolean(settingsForm.irModuleEnabled),
        walletEnabled: Boolean(settingsForm.walletEnabled),
        aiAssistantEnabled: Boolean(settingsForm.aiAssistantEnabled),
      }),
    });
    if (res.ok) {
      toast.success("System settings saved and logged.");
      load();
    } else toast.error("Permission denied or invalid values.");
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "createUser", ...newUser }),
    });
    if (res.ok) {
      toast.success("User created with default password Password@123.");
      setUserOpen(false);
      setNewUser({ loginId: "", name: "", email: "", role: "STUDENT" });
      load();
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to create user.");
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const m = data.metrics || {};

  return (
    <PortalShell>
      <PageHeader
        title="Administration & Governance Console"
        subtitle="Institution-wide analytics, users, departments, configurable regulations & audit logs"
        action={
          <div className="flex flex-wrap gap-2">
            <a href="/samples/students_sample.csv" download>
              <Button variant="outline" size="sm"><Download className="w-3.5 h-3.5" /> Sample CSV</Button>
            </a>
            <Button size="sm" onClick={() => setUserOpen(true)}><UserPlus className="w-3.5 h-3.5" /> Add User</Button>
          </div>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={m.totalStudents ?? 0} hint={`${m.totalDepartments ?? 0} departments`} tone="navy" icon={<Users className="w-5 h-5" />} />
        <StatCard label="Faculty Members" value={m.totalFaculty ?? 0} hint={`${m.totalCourses ?? 0} courses`} tone="blue" icon={<Building2 className="w-5 h-5" />} />
        <StatCard label="Fee Collection Rate" value={`${m.collectionRate ?? 0}%`} hint={formatINR(m.totalFeesCollected ?? 0)} tone="success" icon={<Wallet className="w-5 h-5" />} />
        <StatCard label="Pending Approvals" value={(m.pendingServices ?? 0) + (m.pendingLeaves ?? 0)} hint={`${m.pendingServices ?? 0} services · ${m.pendingLeaves ?? 0} leaves`} tone="warning" icon={<ShieldCheck className="w-5 h-5" />} />
      </div>

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Departments" },
            { id: "users", label: "User Management", count: data.users?.length || 0 },
            { id: "settings", label: "System Settings" },
            { id: "audit", label: "Audit Logs", count: data.auditLogs?.length || 0 },
          ]}
        />
      </div>

      {tab === "overview" && (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(data.departments || []).map((d: any) => (
            <Card key={d.id} className="p-5 space-y-2">
              <Badge tone="gold">{d.code}</Badge>
              <h3 className="text-sm font-bold">{d.name}</h3>
              <p className="text-xs text-[#64748B]">HOD: {d.hodName}</p>
              <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 flex justify-between text-[11px] text-[#64748B]">
                <span>{d._count.students} students</span>
                <span>{d._count.faculty} faculty</span>
                <span>{d._count.courses} courses</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "users" && (
        <Card>
          <CardHeader title="Platform Users (All 12 Roles)" />
          <div className="p-5">
            <DataTable
              rows={data.users || []}
              exportName="mycampus-users.csv"
              columns={[
                { key: "loginId", label: "Login ID" },
                { key: "name", label: "Name" },
                { key: "email", label: "Email" },
                { key: "role", label: "Role", render: (r) => <Badge tone="blue">{ROLE_LABELS[r.role] || r.role}</Badge> },
                { key: "active", label: "Status", render: (r) => <Badge tone={r.active ? "success" : "danger"}>{r.active ? "ACTIVE" : "INACTIVE"}</Badge> },
                {
                  key: "lastLoginAt",
                  label: "Last Login",
                  render: (r) => (r.lastLoginAt ? formatDateShort(r.lastLoginAt) : "Never"),
                },
              ]}
            />
          </div>
        </Card>
      )}

      {tab === "settings" && settingsForm && (
        <Card className="max-w-2xl">
          <CardHeader title="Institution & Module Settings" subtitle="Changes take effect immediately across MYCAMPUS" />
          <form onSubmit={saveSettings} className="p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Minimum Attendance Threshold (%)</label>
                <Input type="number" min={50} max={95} value={settingsForm.attendanceThreshold} onChange={(e) => setSettingsForm({ ...settingsForm, attendanceThreshold: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Active Regulation</label>
                <Input value={settingsForm.regulation} onChange={(e) => setSettingsForm({ ...settingsForm, regulation: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Current Semester</label>
                <Input value={settingsForm.currentSemester} onChange={(e) => setSettingsForm({ ...settingsForm, currentSemester: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Academic Year</label>
                <Input value={settingsForm.currentAcademicYear} onChange={(e) => setSettingsForm({ ...settingsForm, currentAcademicYear: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2 pt-2">
              {[
                { key: "irModuleEnabled", label: "Enable International Relations Module" },
                { key: "walletEnabled", label: "Enable Student Campus Wallet" },
                { key: "aiAssistantEnabled", label: "Enable CampusLedger AI Assistant" },
              ].map((sw) => (
                <label key={sw.key} className="flex items-center justify-between p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 cursor-pointer">
                  <span className="text-xs font-medium">{sw.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(settingsForm[sw.key])}
                    onChange={(e) => setSettingsForm({ ...settingsForm, [sw.key]: e.target.checked })}
                  />
                </label>
              ))}
            </div>
            <Button type="submit">Save Configuration</Button>
          </form>
        </Card>
      )}

      {tab === "audit" && (
        <Card>
          <CardHeader title="Security Audit Logs" subtitle="Immutable trail of logins, approvals, payments & config changes" />
          <div className="p-5">
            <DataTable
              rows={data.auditLogs || []}
              exportName="mycampus-audit-logs.csv"
              columns={[
                { key: "createdAt", label: "Time", render: (r) => formatDateShort(r.createdAt) },
                { key: "action", label: "Action", render: (r) => <Badge tone="navy">{r.action}</Badge> },
                { key: "entity", label: "Entity" },
                { key: "user", label: "Actor", csvValue: (r) => r.user?.name || "System", render: (r) => r.user?.name || "System" },
                { key: "details", label: "Details" },
              ]}
            />
          </div>
        </Card>
      )}

      <Modal open={userOpen} onClose={() => setUserOpen(false)} title="Create New Account">
        <form onSubmit={createUser} className="space-y-3">
          <Input value={newUser.loginId} onChange={(e) => setNewUser({ ...newUser, loginId: e.target.value })} placeholder="Registration No / Employee ID" required />
          <Input value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Full Name" required />
          <Input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="Email Address" required />
          <Select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
            {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Button type="submit" className="w-full">Create Account</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
