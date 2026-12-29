import { cn } from "@/lib/utils";

export function KecLogo({
  size = 36,
  variant = "navy",
  className,
}: {
  size?: number;
  variant?: "navy" | "light";
  className?: string;
}) {
  const bg = variant === "navy" ? "#102A56" : "#FFFFFF";
  const fg = variant === "navy" ? "#FFFFFF" : "#102A56";
  const gold = "#D4A843";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-label="KEC Monogram"
    >
      <rect width="48" height="48" rx="12" fill={bg} />
      <path
        d="M24 6L38 12V24C38 33.2 31.8 40.3 24 42C16.2 40.3 10 33.2 10 24V12L24 6Z"
        stroke={gold}
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M17.5 16V32M17.5 24L25.5 16M21.2 20.3L26.5 32M29.5 16H32.5V32H29.5"
        stroke={fg}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31" cy="12.5" r="1.8" fill={gold} />
    </svg>
  );
}
