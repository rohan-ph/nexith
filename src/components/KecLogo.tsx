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
    <img
      src="/mycampus-logo.svg"
      alt="MYCAMPUS Logo"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("shrink-0 rounded-xl shadow-xs", className)}
    />
  );
}
