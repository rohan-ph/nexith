"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpDown, Download, Search, X } from "lucide-react";
import { cn, downloadCSV } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] shadow-[0_1px_2px_rgba(16,42,86,0.04)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-[#E2E8F0] dark:border-slate-800", className)}>
      <div>
        <h3 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-white">{title}</h3>
        {subtitle && <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "gold";
  size?: "sm" | "md" | "lg";
}) {
  const variants = {
    primary: "bg-[#102A56] text-white hover:bg-[#183b75] dark:bg-[#2563EB] dark:hover:bg-blue-500 shadow-xs",
    secondary: "bg-[#2563EB] text-white hover:bg-blue-700 shadow-xs",
    outline: "border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800",
    ghost: "text-[#64748B] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white",
    danger: "bg-[#DC2626] text-white hover:bg-red-700",
    gold: "bg-[#D4A843] text-[#102A56] hover:bg-[#c59a38] font-semibold",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-9.5 px-4 text-sm rounded-xl gap-2",
    lg: "h-11 px-5 text-sm rounded-xl gap-2",
  };
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
    />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full h-10 px-3.5 text-sm rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition",
        className
      )}
    />
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "w-full h-10 px-3 text-sm rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition",
        className
      )}
    >
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full p-3 text-sm rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition",
        className
      )}
    />
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "navy" | "blue" | "success" | "warning" | "danger" | "gold";
  className?: string;
}) {
  const tones = {
    neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    navy: "bg-[#102A56]/10 text-[#102A56] dark:bg-blue-500/20 dark:text-blue-200",
    blue: "bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-300",
    success: "bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-300",
    warning: "bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300",
    danger: "bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-300",
    gold: "bg-amber-50 text-[#9b761f] dark:bg-amber-950/50 dark:text-[#D4A843]",
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">{title}</h1>
        {subtitle && <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "navy",
  action,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  tone?: "navy" | "blue" | "success" | "warning" | "danger" | "gold";
  action?: React.ReactNode;
}) {
  const iconBg = {
    navy: "bg-[#102A56]/10 text-[#102A56] dark:bg-blue-500/20 dark:text-blue-300",
    blue: "bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-300",
    success: "bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/60 dark:text-emerald-300",
    warning: "bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-amber-300",
    danger: "bg-red-50 text-[#DC2626] dark:bg-red-950/60 dark:text-red-300",
    gold: "bg-amber-50 text-[#9b761f] dark:bg-amber-950/60 dark:text-[#D4A843]",
  };
  return (
    <Card className="p-5 flex flex-col justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">{label}</p>
          <p className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white mt-1">{value}</p>
        </div>
        <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0", iconBg[tone])}>
          {icon}
        </div>
      </div>
      {(hint || action) && (
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span>{hint}</span>
          {action}
        </div>
      )}
    </Card>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn("w-full rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#111A2E] shadow-2xl overflow-hidden", maxWidth)}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] dark:border-slate-800">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-[#64748B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 overflow-x-auto max-w-full">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer",
            active === tab.id
              ? "bg-white dark:bg-[#111A2E] text-[#102A56] dark:text-white shadow-xs"
              : "text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-200"
          )}
        >
          {tab.label}
          {typeof tab.count === "number" && (
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200/70 dark:bg-slate-700 text-[10px]">
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800", className)} />;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="py-12 px-6 text-center">
      <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{title}</p>
      {description && <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export interface DataColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  csvValue?: (row: T) => string | number;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function DataTable<T extends Record<string, any>>({
  rows,
  columns,
  searchPlaceholder = "Search records...",
  exportName,
}: {
  rows: T[];
  columns: DataColumn<T>[];
  searchPlaceholder?: string;
  exportName?: string;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q
      ? rows.filter((r) =>
          columns.some((c) => {
            const val = c.csvValue ? c.csvValue(r) : r[c.key];
            return String(val ?? "").toLowerCase().includes(q);
          })
        )
      : rows;
    if (sortKey) {
      list = [...list].sort((a, b) => {
        const va = String(a[sortKey] ?? "");
        const vb = String(b[sortKey] ?? "");
        return sortAsc ? va.localeCompare(vb, undefined, { numeric: true }) : vb.localeCompare(va, undefined, { numeric: true });
      });
    }
    return list;
  }, [rows, columns, query, sortKey, sortAsc]);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9 h-9 text-xs"
          />
        </div>
        {exportName && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCSV(
                exportName,
                columns.map((c) => c.label),
                filtered.map((r) => columns.map((c) => (c.csvValue ? c.csvValue(r) : String(r[c.key] ?? ""))))
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-slate-800">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-900/70 text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 font-semibold whitespace-nowrap">
                  {col.sortable !== false ? (
                    <button onClick={() => handleSort(col.key)} className="inline-flex items-center gap-1 hover:text-[#0F172A] dark:hover:text-white cursor-pointer">
                      {col.label}
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-xs text-[#64748B]">
                  No matching records found.
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
                <tr key={String(row.id ?? idx)} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-xs text-[#0F172A] dark:text-slate-200 align-middle">
                      {col.render ? col.render(row) : String(row[col.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
