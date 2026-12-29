"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { ALL_SEARCHABLE_ROUTES } from "@/lib/navigation";
import { useApp } from "./AppContext";

export function CommandPalette() {
  const { commandOpen, setCommandOpen } = useApp();
  const [q, setQ] = useState("");
  const router = useRouter();

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return ALL_SEARCHABLE_ROUTES.slice(0, 12);
    return ALL_SEARCHABLE_ROUTES.filter(
      (r) => r.label.toLowerCase().includes(term) || r.group.toLowerCase().includes(term)
    ).slice(0, 14);
  }, [q]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#E2E8F0] dark:border-slate-800">
          <Search className="w-4 h-4 text-[#64748B]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Jump to any MYKEC page or feature..."
            className="flex-1 bg-transparent text-sm text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            onClick={() => setCommandOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-[#64748B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {matches.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#64748B]">No matching pages found.</p>
          ) : (
            matches.map((m) => (
              <button
                key={`${m.href}-${m.label}`}
                onClick={() => {
                  router.push(m.href);
                  setCommandOpen(false);
                  setQ("");
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-[#0F172A] dark:text-slate-100">{m.label}</p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">{m.group}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
              </button>
            ))
          )}
        </div>
        <div className="px-4 py-2 border-t border-[#E2E8F0] dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-[11px] text-[#64748B] flex items-center justify-between">
          <span>Tip: Press Ctrl + K anytime to search</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
