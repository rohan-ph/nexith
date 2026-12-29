import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateShort(dateStr: string | Date): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatTimeAgo(dateStr: string | Date): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateShort(d);
}

export function computeAttendanceAdvice(
  attended: number,
  total: number,
  threshold = 75
) {
  const pct = total === 0 ? 100 : (attended / total) * 100;
  const t = threshold / 100;
  let classesNeeded = 0;
  let canMiss = 0;
  if (pct < threshold && total > 0) {
    classesNeeded = Math.max(0, Math.ceil((t * total - attended) / (1 - t)));
  } else if (total > 0) {
    canMiss = Math.max(0, Math.floor(attended / t - total));
  }
  return {
    percentage: Number(pct.toFixed(1)),
    status:
      pct >= threshold
        ? pct >= threshold + 10
          ? "SAFE"
          : "WATCH"
        : "LOW",
    classesNeeded,
    canMiss,
  } as const;
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (cell: string | number) => {
    const s = String(cell ?? "");
    return `"${s.replaceAll('"', '""')}"`;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadICS(filename: string, events: { title: string; dayOfWeek: number; startTime: string; endTime: string; room: string }[]) {
  const now = new Date();
  const monday = new Date(now);
  const day = monday.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  monday.setDate(monday.getDate() + diff);

  const pad = (n: number) => String(n).padStart(2, "0");
  const formatDT = (date: Date, time: string) => {
    const [hh, mm] = time.split(":").map(Number);
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(hh)}${pad(mm)}00`;
  };

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MYKEC//Kuppam Engineering College//EN",
    "CALSCALE:GREGORIAN",
  ];

  for (const ev of events) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + (ev.dayOfWeek - 1));
    lines.push(
      "BEGIN:VEVENT",
      `UID:${crypto.randomUUID()}@mykec.edu.in`,
      `SUMMARY:${ev.title}`,
      `LOCATION:${ev.room}`,
      `DTSTART:${formatDT(d, ev.startTime)}`,
      `DTEND:${formatDT(d, ev.endTime)}`,
      "RRULE:FREQ=WEEKLY;COUNT=16",
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
