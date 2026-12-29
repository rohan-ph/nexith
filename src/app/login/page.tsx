"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BookOpen, Eye, EyeOff, GraduationCap, Lock, Users } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useApp } from "@/components/AppContext";

const ROLE_OPTIONS = [
  { role: "STUDENT" as const, label: "Student", icon: GraduationCap, placeholder: "e.g., 24KE1A0501" },
  { role: "FACULTY" as const, label: "Faculty", icon: BookOpen, placeholder: "e.g., FAC101" },
  { role: "PARENT" as const, label: "Parent", icon: Users, placeholder: "e.g., PAR501" },
];

export default function LoginPage() {
  const router = useRouter();
  const { refreshSession } = useApp();

  const [role, setRole] = useState<"STUDENT" | "FACULTY" | "PARENT">("STUDENT");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeRole = ROLE_OPTIONS.find((r) => r.role === role) ?? ROLE_OPTIONS[0];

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
      {/* Left Institutional Panel — Centered KEC Logo + MYKEC below */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col items-center justify-center p-12 xl:p-16 bg-[#102A56] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-[#2563EB]/25 blur-3xl" />
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#D4A843]/15 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-md">
          <div className="w-48 h-48 xl:w-56 xl:h-56 rounded-full bg-white p-4 shadow-2xl border-4 border-[#D4A843]/80 flex items-center justify-center overflow-hidden">
            <img
              src="/kec-logo.png"
              alt="Kuppam Engineering College Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="mt-7 text-5xl font-extrabold tracking-tight leading-none">
            MY<span className="text-[#D4A843]">KEC</span>
          </h1>
          <p className="mt-3 text-base font-medium text-blue-100/90">
            Kuppam Engineering College
          </p>
          <p className="mt-1 text-sm text-blue-100/70">
            One Campus. One Platform.
          </p>
        </div>

        <p className="absolute bottom-8 z-10 text-xs text-blue-100/55">
          © 2026 Kuppam Engineering College · Kuppam, Andhra Pradesh
        </p>
      </div>

      {/* Right Clean Login Form */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-[420px] mx-auto">
          {/* Mobile Brand Header */}
          <div className="flex flex-col items-center text-center lg:hidden mb-8">
            <div className="w-24 h-24 rounded-full bg-white p-2 shadow-md border-2 border-[#D4A843]/80 flex items-center justify-center overflow-hidden">
              <img
                src="/kec-logo.png"
                alt="Kuppam Engineering College Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#102A56] dark:text-white leading-none">
              MY<span className="text-[#D4A843]">KEC</span>
            </p>
            <p className="text-xs text-[#64748B] mt-1">Kuppam Engineering College</p>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Sign in to MYKEC
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Choose your portal below to continue.
          </p>

          {/* 3 Clean Role Selector Cards */}
          <div className="grid grid-cols-3 gap-2.5 mt-6">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const active = role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => {
                    setRole(item.role);
                    setError(null);
                  }}
                  className={`flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-2xl border transition cursor-pointer ${
                    active
                      ? "border-[#102A56] bg-[#102A56] text-white shadow-sm dark:border-[#2563EB] dark:bg-[#2563EB]"
                      : "border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] text-[#475569] dark:text-slate-300 hover:border-slate-300"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-semibold">{item.label}</span>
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
                placeholder={activeRole.placeholder}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#0F172A] dark:text-slate-200">Password</label>
                <button
                  type="button"
                  onClick={() => toast.info("Please contact the KEC ERP Helpdesk to reset your password.")}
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
                  placeholder="Enter your password"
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
              {submitting ? "Signing in..." : `Sign in as ${activeRole.label}`}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
