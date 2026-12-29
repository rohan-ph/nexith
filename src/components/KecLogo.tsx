import { cn } from "@/lib/utils";

export function KecLogo({
  size = 36,
  className,
}: {
  size?: number;
  variant?: "navy" | "light";
  className?: string;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "shrink-0 rounded-xl bg-white p-0.5 flex items-center justify-center overflow-hidden shadow-xs border border-slate-200/80",
        className
      )}
    >
      <img
        src="/kec-logo.png"
        alt="Kuppam Engineering College Logo"
        className="w-full h-full object-contain"
      />
    </div>
  );
}
