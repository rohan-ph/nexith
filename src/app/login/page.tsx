"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, HelpCircle, Lock, Megaphone, ShieldCheck, UserCheck } from "lucide-react";
import { KecLogo } from "@/components/KecLogo";
import { Button, Input, Select } from "@/components/ui";
import { DEMO_ACCOUNTS, ROLE_LABELS } from "@/lib/constants";
import { useApp } from "@/components/AppContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshSession } = useApp();

  const [role, setRole] = useState("ANY");
  const [loginId, setLoginId] = useState("24KE1A0501");
  const [password, setPassword] = useState("Password@123");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(true);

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

  const quickFill = (id: string, targetRole: string) => {
    setLoginId(id);
    setRole(targetRole);
    setPassword("Password@123");
    setError(null);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#0B1220]">
      {/* Left Institutional Panel */}
      <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-10 xl:p-14 bg-[#102A56] text-white overflow-hidden">
        {/* Subtle Architectural Grid Accent */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-[#2563EB]/25 blur-3xl" />
        <div className="absolute top-16 right-16 w-64 h-64 rounded-full bg-[#D4A843]/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3.5">
          <KecLogo size={46} variant="light" />
          <div>
            <p className="text-xl font-bold tracking-tight">
              MY<span className="text-[#D4A843]">KEC</span>
            </p>
            <p className="text-xs text-blue-100/80">Kuppam Engineering College · Kuppam, AP</p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl my-auto py-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#D4A843] mb-5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Unified Digital Campus Platform
          </span>
          <h1 className="text-4xl xl:text-[42px] font-bold tracking-tight leading-[1.12]">
            One Campus.<br />One Platform.
          </h1>
          <p className="mt-4 text-[15px] text-blue-100/80 leading-relaxed">
            Manage academics, attendance, examinations, fees, hostel requests, library records,
            and campus services from a single role-secured portal built for students, faculty,
            parents, and leadership.
          </p>

          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
              <Megaphone className="w-4 h-4 text-[#D4A843] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold">Semester Portal Notice (Demo)</p>
                <p className="text-xs text-blue-100/75 mt-0.5">
                  Replace this panel with official campus photographs and live institutional notices during deployment.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-blue-100/60">
          <span>© 2026 Kuppam Engineering College</span>
          <span>MYKEC ERP · Role-Based Access</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-3 mb-7">
            <KecLogo size={40} />
            <div>
              <p className="text-lg font-bold text-[#102A56] dark:text-white leading-none">
                MY<span className="text-[#D4A843]">KEC</span>
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">Kuppam Engineering College</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Welcome Back
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Sign in with your college Registration Number or Employee ID.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs font-medium text-[#DC2626] dark:text-red-300">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Portal Role
              </label>
              <Select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="ANY">Auto-detect Role from ID</option>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Registration Number / Employee ID
              </label>
              <Input
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="e.g., 24KE1A0501 or FAC101"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => toast.info("Contact IT ERP Helpdesk (admin@kec.edu.in) or use demo password: Password@123")}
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
                  placeholder="Enter password"
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#102A56]"
                />
                Remember me on this device
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                <Lock className="w-3 h-3" /> Encrypted Session
              </span>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In to MYKEC"}
            </Button>
          </form>

          {/* Synthetic Demo Accounts Switcher */}
          <div className="mt-7 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDemo((s) => !s)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-[#102A56] dark:text-blue-300 bg-slate-50 dark:bg-slate-900/60 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#D4A843]" />
                Demo Accounts (All 12 Roles · Password@123)
              </span>
              <span className="text-[11px] text-[#64748B]">{showDemo ? "Hide" : "Show"}</span>
            </button>
            {showDemo && (
              <div className="p-3 grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.loginId}
                    type="button"
                    onClick={() => quickFill(acc.loginId, acc.role)}
                    className={`text-left px-2.5 py-2 rounded-xl border text-[11px] transition cursor-pointer ${
                      loginId === acc.loginId
                        ? "border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/40"
                        : "border-[#E2E8F0] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <p className="font-semibold text-[#0F172A] dark:text-white truncate">{acc.loginId}</p>
                    <p className="text-[10px] text-[#64748B] truncate">{ROLE_LABELS[acc.role]}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Need help signing in? Contact KEC ERP Support Desk.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
