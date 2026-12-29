"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BookOpen, Eye, EyeOff, GraduationCap, Lock, Users } from "lucide-react";
import { KecLogo } from "@/components/KecLogo";
import { Button, Input } from "@/components/ui";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { useApp } from "@/components/AppContext";

const ROLE_ICONS = {
  STUDENT: GraduationCap,
  FACULTY: BookOpen,
  PARENT: Users,
} as const;

export default function LoginPage() {
  const router = useRouter();
  const { refreshSession } = useApp();

  const [role, setRole] = useState<"STUDENT" | "FACULTY" | "PARENT">("STUDENT");
  const [loginId, setLoginId] = useState("24KE1A0501");
  const [password, setPassword] = useState("Password@123");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectRole = (r: "STUDENT" | "FACULTY" | "PARENT") => {
    setRole(r);
    const acc = DEMO_ACCOUNTS.find((a) => a.role === r);
    if (acc) setLoginId(acc.loginId);
    setPassword("Password@123");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, password, role, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      await refreshSession();
      toast.success(`Welcome back, ${data.user.name}`);
      router.push(data.redirectTo || "/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#0B1220]">
      {/* Left Institutional Brand Panel */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between p-12 xl:p-16 bg-[#102A56] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-[#2563EB]/25 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3.5">
          <KecLogo size={44} variant="light" />
          <div>
            <p className="text-xl font-bold tracking-tight">
              MY<span className="text-[#D4A843]">KEC</span>
            </p>
            <p className="text-xs text-blue-100/80">Kuppam Engineering College · Kuppam, AP</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg my-auto">
          <h1 className="text-4xl font-bold tracking-tight leading-[1.14]">
            One Campus.<br />Three Focused Portals.
          </h1>
          <p className="mt-4 text-sm text-blue-100/80 leading-relaxed">
            A calm, organized portal where every role sees exactly what matters — no clutter, no confusion.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: GraduationCap, title: "Student Portal", desc: "Attendance & calculator, timetable, assignments, marks, fees, and hostel leave passes." },
              { icon: BookOpen, title: "Faculty Portal", desc: "Mark attendance, post assignment questions, grade submissions, upload notes, and enter exam marks." },
              { icon: Users, title: "Parent Portal", desc: "Complete real-time view of your ward’s attendance, grades, assignments, fees, and hostel logs." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div className="h-9 w-9 rounded-xl bg-[#D4A843]/20 text-[#D4A843] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-blue-100/75 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-100/55">
          © 2026 Kuppam Engineering College · Demo environment with synthetic records
        </p>
      </div>

      {/* Right Clean Login Form */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-[420px] mx-auto">
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <KecLogo size={40} />
            <div>
              <p className="text-lg font-bold text-[#102A56] dark:text-white leading-none">
                MY<span className="text-[#D4A843]">KEC</span>
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">Kuppam Engineering College</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Sign in to MYKEC
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Choose your portal below to continue.
          </p>

          {/* 3 Clean Role Selector Cards */}
          <div className="grid grid-cols-3 gap-2.5 mt-6">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = ROLE_ICONS[acc.role as keyof typeof ROLE_ICONS];
              const active = role === acc.role;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => selectRole(acc.role as "STUDENT" | "FACULTY" | "PARENT")}
                  className={`flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-2xl border transition cursor-pointer ${
                    active
                      ? "border-[#102A56] bg-[#102A56] text-white shadow-sm dark:border-[#2563EB] dark:bg-[#2563EB]"
                      : "border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] text-[#475569] dark:text-slate-300 hover:border-slate-300"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-semibold">{acc.label}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs font-medium text-[#DC2626] dark:text-red-300">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                {role === "STUDENT" ? "Registration Number" : role === "FACULTY" ? "Employee ID" : "Parent ID"}
              </label>
              <Input
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder={role === "STUDENT" ? "24KE1A0501" : role === "FACULTY" ? "FAC101" : "PAR501"}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#0F172A] dark:text-slate-200">Password</label>
                <button
                  type="button"
                  onClick={() => toast.info("Demo password for all 3 portals: Password@123")}
                  className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Toggle password"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Keep me signed in
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                <Lock className="w-3 h-3" /> Encrypted
              </span>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Signing in..." : `Sign in as ${role === "STUDENT" ? "Student" : role === "FACULTY" ? "Faculty" : "Parent"}`}
            </Button>
          </form>

          <div className="mt-6 p-3.5 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] text-[11px] text-[#64748B] space-y-1">
            <p className="font-semibold text-[#0F172A] dark:text-white">Demo Credentials (Password: <code className="text-[#102A56] dark:text-blue-300">Password@123</code>)</p>
            <p>Student: <strong>24KE1A0501</strong> · Faculty: <strong>FAC101</strong> · Parent: <strong>PAR501</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
}
