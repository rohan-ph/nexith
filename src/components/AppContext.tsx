"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Lang } from "@/lib/i18n";

export interface AppUser {
  id: string;
  loginId: string;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  language: string;
  studentProfile?: {
    id: string;
    regNo: string;
    semester: number;
    semesterCode: string;
    cgpa: number;
    section: string;
    department: { code: string; name: string };
  } | null;
  facultyProfile?: {
    empId: string;
    designation: string;
    department: { code: string; name: string };
  } | null;
}

interface AppContextValue {
  user: AppUser | null;
  settings: {
    currentSemester: string;
    currentAcademicYear: string;
    attendanceThreshold: number;
    irModuleEnabled: boolean;
    walletEnabled: boolean;
    aiAssistantEnabled: boolean;
  } | null;
  unreadCount: number;
  loading: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  pinnedRoutes: string[];
  togglePin: (href: string) => void;
  recentRoutes: string[];
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [settings, setSettings] = useState<AppContextValue["settings"]>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>("en");
  const [pinnedRoutes, setPinnedRoutes] = useState<string[]>([
    "/academics/attendance",
    "/academics/timetable",
    "/academics/assignments",
    "/finance",
  ]);
  const [recentRoutes, setRecentRoutes] = useState<string[]>([]);
  const [commandOpen, setCommandOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setUser(data.user);
      setSettings(data.settings);
      setUnreadCount(data.unreadNotifications ?? 0);
      if (data.user?.language === "te" || data.user?.language === "en") {
        setLangState(data.user.language);
      }
      if (data.user?.preferences?.pinnedRoutesJson) {
        try {
          setPinnedRoutes(JSON.parse(data.user.preferences.pinnedRoutesJson));
        } catch {}
      }
      if (data.user?.preferences?.recentRoutesJson) {
        try {
          setRecentRoutes(JSON.parse(data.user.preferences.recentRoutesJson));
        } catch {}
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  // Global Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Track recent routes
  useEffect(() => {
    if (!user || pathname === "/login") return;
    setRecentRoutes((prev) => [pathname, ...prev.filter((r) => r !== pathname)].slice(0, 5));
  }, [pathname, user]);

  const setLang = async (next: Lang) => {
    setLangState(next);
    if (user) {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: next }),
      }).catch(() => {});
    }
  };

  const togglePin = async (href: string) => {
    const next = pinnedRoutes.includes(href)
      ? pinnedRoutes.filter((p) => p !== href)
      : [...pinnedRoutes, href];
    setPinnedRoutes(next);
    if (user) {
      await fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinnedRoutes: next }),
      }).catch(() => {});
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  return (
    <AppContext.Provider
      value={{
        user,
        settings,
        unreadCount,
        loading,
        lang,
        setLang,
        pinnedRoutes,
        togglePin,
        recentRoutes,
        commandOpen,
        setCommandOpen,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
