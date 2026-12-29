"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  FolderCheck,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Languages,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquareHeart,
  Moon,
  Pin,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { BOTTOM_NAV_ITEMS, NAV_ITEMS, NavItem } from "@/lib/navigation";
import { ROLE_LABELS } from "@/lib/constants";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useApp } from "./AppContext";
import { KecLogo } from "./KecLogo";
import { CommandPalette } from "./CommandPalette";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  GraduationCap,
  ShieldCheck,
  Users,
  BookOpen,
  FileSpreadsheet,
  FolderCheck,
  Wallet,
  CalendarDays,
  Globe,
  ClipboardList,
  Building2,
  MessageSquareHeart,
  Briefcase,
  Library,
  Sparkles,
  HelpCircle,
  Settings,
};

export function PortalShell({ children }: { children: React.ReactNode }) {
  const {
    user,
    settings,
    unreadCount,
    loading,
    lang,
    setLang,
    pinnedRoutes,
    togglePin,
    setCommandOpen,
    logout,
  } = useApp();

  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navSearch, setNavSearch] = useState("");
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({ academics: true });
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

  const visibleNav = useMemo(() => {
    const role = user?.role || "STUDENT";
    const term = navSearch.trim().toLowerCase();
    return NAV_ITEMS.filter((item) => {
      if (item.id === "international" && settings && !settings.irModuleEnabled && role !== "ADMIN") {
        return false;
      }
      if (item.id === "assistant" && settings && !settings.aiAssistantEnabled && role !== "ADMIN") {
        return false;
      }
      if (item.roles && !item.roles.includes(role)) return false;
      if (!term) return true;
      return (
        item.label.toLowerCase().includes(term) ||
        item.children?.some((c) => c.label.toLowerCase().includes(term))
      );
    });
  }, [user?.role, settings, navSearch]);

  const breadcrumb = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) return "Dashboard";
    return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1).replaceAll("-", " ")).join(" / ");
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220]">
        <div className="flex flex-col items-center gap-3">
          <KecLogo size={48} />
          <p className="text-sm font-medium text-[#64748B]">Loading MYKEC Portal...</p>
        </div>
      </div>
    );
  }

  const renderNavItem = (item: NavItem) => {
    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
    const isActive =
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href ||
          (item.children?.some((c) => pathname.startsWith(c.href)) ?? false) ||
          pathname.startsWith(item.href + "/");
    const isOpen = openMenus[item.id] ?? isActive;
    const label = lang === "te" ? item.labelTe : item.label;

    if (item.children && !collapsed) {
      return (
        <div key={item.id}>
          <button
            onClick={() => setOpenMenus((prev) => ({ ...prev, [item.id]: !isOpen }))}
            className={cn(
              "w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition cursor-pointer",
              isActive
                ? "bg-[#102A56]/8 text-[#102A56] dark:bg-blue-500/15 dark:text-blue-200"
                : "text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            )}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-[#2563EB]" : "text-[#64748B]")} />
              <span className="truncate">{label}</span>
            </span>
            <ChevronDown className={cn("w-3.5 h-3.5 shrink-0 transition-transform", isOpen && "rotate-180")} />
          </button>
          {isOpen && (
            <div className="ml-6 mt-1 pl-3 border-l border-[#E2E8F0] dark:border-slate-800 space-y-0.5">
              {item.children.map((child) => {
                const cActive = pathname === child.href;
                return (
                  <Link
                    key={child.href}
                    href={child.href}
                    className={cn(
                      "block px-2.5 py-1.5 rounded-lg text-[12.5px] transition",
                      cActive
                        ? "bg-[#2563EB] text-white font-medium"
                        : "text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
                    )}
                  >
                    {lang === "te" && child.labelTe ? child.labelTe : child.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        title={collapsed ? label : undefined}
        className={cn(
          "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition",
          collapsed && "justify-center px-2",
          isActive
            ? "bg-[#102A56] text-white dark:bg-[#2563EB] shadow-xs"
            : "text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
        )}
      >
        <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-white" : "text-[#64748B]")} />
        {!collapsed && <span className="truncate">{label}</span>}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className={cn("h-16 px-4 flex items-center gap-3 border-b border-[#E2E8F0] dark:border-slate-800", collapsed && "justify-center px-2")}>
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <KecLogo size={34} />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[15px] font-bold tracking-tight text-[#102A56] dark:text-white leading-none">
                MY<span className="text-[#D4A843]">KEC</span>
              </p>
              <p className="text-[10px] text-[#64748B] dark:text-slate-400 truncate mt-1">
                Kuppam Engg. College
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

      {/* Nav search */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Filter menu..."
              className="w-full h-8 pl-8 pr-2.5 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-transparent focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-950 focus:outline-none transition"
            />
          </div>
        </div>
      )}

      {/* Pinned */}
      {!collapsed && pinnedRoutes.length > 0 && !navSearch && (
        <div className="px-3 pt-3">
          <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Pinned
          </p>
          <div className="flex flex-wrap gap-1 px-1">
            {pinnedRoutes.slice(0, 4).map((href) => {
              const label = href.split("/").filter(Boolean).pop()?.replaceAll("-", " ") || "Home";
              return (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-[#475569] dark:text-slate-300 hover:bg-[#102A56] hover:text-white transition capitalize"
                >
                  <Pin className="w-2.5 h-2.5" />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {visibleNav.map(renderNavItem)}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-[#E2E8F0] dark:border-slate-800 space-y-1">
        {BOTTOM_NAV_ITEMS.map(renderNavItem)}
        <button
          onClick={logout}
          title={collapsed ? "Sign Out" : undefined}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  const isPinned = pinnedRoutes.includes(pathname);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1220]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#0F172A] transition-all duration-200 sticky top-0 h-screen",
          collapsed ? "w-[72px]" : "w-[260px]"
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
          <aside className="relative w-[270px] max-w-[85vw] bg-white dark:bg-[#0F172A] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 border-b border-[#E2E8F0] dark:border-slate-800 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block min-w-0">
              <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                MYKEC Portal / <span className="text-[#0F172A] dark:text-white">{breadcrumb}</span>
              </p>
            </div>
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden md:flex items-center gap-2 h-9 px-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-[#64748B] hover:border-slate-300 dark:hover:border-slate-600 w-56 lg:w-72 transition cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="truncate flex-1 text-left">{t(lang, "searchPlaceholder")}</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-[#102A56]/6 dark:bg-blue-500/15 text-[11px] font-semibold text-[#102A56] dark:text-blue-200 border border-[#102A56]/10">
              {settings?.currentSemester || "SEM-V"} · {settings?.currentAcademicYear || "2026-27"}
            </span>

            <button
              onClick={() => togglePin(pathname)}
              title={isPinned ? "Unpin page" : "Pin page to sidebar"}
              className={cn(
                "p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer",
                isPinned ? "text-[#D4A843]" : "text-[#64748B]"
              )}
            >
              <Pin className="w-4 h-4" />
            </button>

            <button
              onClick={() => setLang(lang === "en" ? "te" : "en")}
              title="Toggle English / Telugu"
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-[11px] font-semibold text-[#475569] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              {lang === "en" ? "తెలుగు" : "EN"}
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

            <div className="relative">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <div className="h-8 w-8 rounded-full bg-[#102A56] text-white text-xs font-bold flex items-center justify-center">
                  {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-white leading-none">{user.name}</p>
                  <p className="text-[10px] text-[#64748B] dark:text-slate-400 mt-0.5">
                    {ROLE_LABELS[user.role] || user.role}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] shadow-xl p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-[#E2E8F0] dark:border-slate-800 mb-1">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-white">{user.loginId}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{user.email}</p>
                  </div>
                  <Link href="/services?tab=profile" className="flex items-center gap-2 px-3 py-2 text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                    <User className="w-3.5 h-3.5" /> Profile & Digital ID
                  </Link>
                  <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Settings className="w-3.5 h-3.5" /> Account Settings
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

        {/* Subtle Demo Data Banner */}
        <div className="px-4 lg:px-6 py-1.5 bg-[#102A56]/[0.03] dark:bg-blue-950/20 border-b border-[#E2E8F0] dark:border-slate-800/80 text-[11px] text-[#64748B] dark:text-slate-400 flex items-center justify-between gap-2 no-print">
          <span>
            <strong className="text-[#102A56] dark:text-blue-300">KEC Demo Environment:</strong> {t(lang, "demoBanner")}
          </span>
          <span className="hidden sm:inline font-medium text-[#D4A843]">One Campus. One Platform.</span>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 pb-28 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-[#E2E8F0] dark:border-slate-800 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md grid grid-cols-5 no-print">
        {[
          { href: "/", icon: Home, label: "Home" },
          { href: "/academics/attendance", icon: BookOpen, label: "Academics" },
          { href: "/academics/timetable", icon: Calendar, label: "Timetable" },
          { href: "/notifications", icon: Bell, label: "Alerts" },
        ].map((item) => {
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
