"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Award,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  FileUp,
  GraduationCap,
  HelpCircle,
  Home,
  Languages,
  LayoutDashboard,
  Library,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareHeart,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { BOTTOM_NAV_ITEMS, getNavSectionsForRole, NavItem } from "@/lib/navigation";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useApp } from "./AppContext";
import { KecLogo } from "./KecLogo";
import { CommandPalette } from "./CommandPalette";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  CheckCircle2,
  Calendar,
  CalendarDays,
  FileUp,
  BookOpen,
  Award,
  Users,
  Wallet,
  Building2,
  ClipboardList,
  Sparkles,
  Library,
  MessageSquareHeart,
  FileSpreadsheet,
  Megaphone,
  GraduationCap,
  Settings,
  HelpCircle,
};

export function PortalShell({ children }: { children: React.ReactNode }) {
  const { user, unreadCount, loading, lang, setLang, setCommandOpen, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const sections = useMemo(() => getNavSectionsForRole(user?.role), [user?.role]);

  const currentTitle = useMemo(() => {
    for (const sec of sections) {
      for (const item of sec.items) {
        if (item.href === pathname) return item.label;
      }
    }
    const parts = pathname.split("/").filter(Boolean);
    if (!parts.length) return "Dashboard";
    return parts[parts.length - 1].replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }, [pathname, sections]);

  const mobileTabs = useMemo(() => {
    if (user?.role === "FACULTY") {
      return [
        { href: "/faculty", icon: Home, label: "Home" },
        { href: "/faculty/attendance", icon: CheckCircle2, label: "Attend." },
        { href: "/faculty/assignments", icon: FileUp, label: "Tasks" },
        { href: "/faculty/marks", icon: FileSpreadsheet, label: "Marks" },
      ];
    }
    if (user?.role === "PARENT") {
      return [
        { href: "/parent", icon: Home, label: "Home" },
        { href: "/parent/attendance", icon: CheckCircle2, label: "Attend." },
        { href: "/parent/results", icon: Award, label: "Results" },
        { href: "/parent/fees", icon: Wallet, label: "Fees" },
      ];
    }
    return [
      { href: "/", icon: Home, label: "Home" },
      { href: "/academics/attendance", icon: CheckCircle2, label: "Attend." },
      { href: "/academics/timetable", icon: Calendar, label: "Timetable" },
      { href: "/notifications", icon: Bell, label: "Alerts" },
    ];
  }, [user?.role]);

  const roleBadgeColor =
    user?.role === "FACULTY"
      ? "bg-amber-50 text-[#9b761f] border-amber-200 dark:bg-amber-950/50 dark:text-[#D4A843] dark:border-amber-800/60"
      : user?.role === "PARENT"
      ? "bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60"
      : "bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60";

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220]">
        <div className="flex flex-col items-center gap-3">
          <KecLogo size={44} />
          <p className="text-sm font-medium text-[#64748B]">Loading MYCAMPUS...</p>
        </div>
      </div>
    );
  }

  const renderItem = (item: NavItem) => {
    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
    const isActive =
      item.href === "/" || item.href === "/faculty" || item.href === "/parent"
        ? pathname === item.href
        : pathname === item.href.split("#")[0] && !item.href.includes("#");
    const label = lang === "te" ? item.labelTe : item.label;

    return (
      <Link
        key={item.id}
        href={item.href}
        title={collapsed ? label : undefined}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors",
          collapsed && "justify-center px-2",
          isActive
            ? "bg-[#102A56] text-white dark:bg-[#2563EB] shadow-xs"
            : "text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-[#0F172A] dark:hover:text-white"
        )}
      >
        <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-white" : "text-[#64748B]")} />
        {!collapsed && <span data-no-translate className="truncate">{label}</span>}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className={cn("h-16 px-4 flex items-center gap-3 border-b border-[#E2E8F0] dark:border-slate-800", collapsed && "justify-center px-2")}>
        <Link href={user.role === "FACULTY" ? "/faculty" : user.role === "PARENT" ? "/parent" : "/"} className="flex items-center gap-2.5 min-w-0">
          <KecLogo size={34} />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[15px] font-bold tracking-tight text-[#102A56] dark:text-white leading-none">
                MY<span className="text-[#D4A843]">CAMPUS</span>
              </p>
              <p data-no-translate className="text-[10px] font-medium text-[#64748B] dark:text-slate-400 mt-1 truncate">
                {lang === "te"
                  ? user.role === "FACULTY"
                    ? "అధ్యాపకుల పోర్టల్"
                    : user.role === "PARENT"
                    ? "తల్లిదండ్రుల పోర్టల్"
                    : "విద్యార్థి పోర్టల్"
                  : `${ROLE_LABELS[user.role] || user.role} Portal`}
              </p>
            </div>
          )}
        </Link>
        {mobileOpen && (
          <button onClick={() => setMobileOpen(false)} className="ml-auto p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                {section.title}
              </p>
            )}
            <div className="space-y-0.5">{section.items.map(renderItem)}</div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[#E2E8F0] dark:border-slate-800 space-y-0.5">
        {BOTTOM_NAV_ITEMS.map(renderItem)}
        <button
          onClick={logout}
          title={collapsed ? "Sign Out" : undefined}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1220]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#0F172A] transition-all duration-200 sticky top-0 h-screen",
          collapsed ? "w-[76px]" : "w-[252px]"
        )}
      >
        {sidebarContent}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle sidebar"
          className="absolute -right-3 top-20 h-6 w-6 rounded-full border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#64748B] flex items-center justify-center shadow-xs hover:text-[#102A56] cursor-pointer"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-[272px] max-w-[85vw] bg-white dark:bg-[#0F172A] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-[#E2E8F0] dark:border-slate-800 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">{currentTitle}</span>
            <span className={cn("hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border", roleBadgeColor)}>
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden md:flex items-center gap-2 h-9 px-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-[#64748B] hover:border-slate-300 w-48 lg:w-60 transition cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-1 text-left">Search...</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => setLang(lang === "en" ? "te" : "en")}
              title="Toggle English / Telugu"
              data-no-translate
              className="inline-flex items-center gap-1 h-9 px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-[11px] font-semibold text-[#475569] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === "en" ? "తెలుగు" : "EN"}</span>
            </button>

            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle theme"
              className="p-2 rounded-xl text-[#64748B] hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-[#D4A843]" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              href="/notifications"
              className="relative p-2 rounded-xl text-[#64748B] hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="relative pl-1">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 pr-2 pl-1 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <div className="h-8 w-8 rounded-full bg-[#102A56] text-white text-xs font-bold flex items-center justify-center">
                  {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <span className="hidden xl:inline text-xs font-semibold text-[#0F172A] dark:text-white">{user.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] shadow-xl p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-[#E2E8F0] dark:border-slate-800 mb-1">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-white">{user.name}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{user.loginId} · {ROLE_LABELS[user.role]}</p>
                  </div>
                  {user.role === "STUDENT" && (
                    <Link href="/services?tab=id" className="flex items-center gap-2 px-3 py-2 text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                      <User className="w-3.5 h-3.5" /> Digital Student ID
                    </Link>
                  )}
                  <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Settings className="w-3.5 h-3.5" /> Settings
                  </Link>
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs rounded-xl text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Role-aware Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-[#E2E8F0] dark:border-slate-800 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md grid grid-cols-5 no-print">
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
                active ? "text-[#2563EB]" : "text-[#64748B]"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#64748B]"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      <CommandPalette />
    </div>
  );
}
