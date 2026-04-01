import { cn } from "@/lib/utils";

export function RatingBar({
  value,
  max = 5,
  label,
  size = "md",
}: {
  value: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
}) {
  const pct = (value / max) * 100;
  return (
    <div className="flex items-center gap-3">
      {label && (
        <span className={cn("text-zinc-400 shrink-0", size === "sm" ? "text-xs w-16" : "text-sm w-20")}>
          {label}
        </span>
      )}
      <div className={cn("flex-1 rounded-full bg-zinc-800", size === "sm" ? "h-1.5" : "h-2")}>
        <div
          className={cn(
            "rounded-full transition-all duration-500",
            size === "sm" ? "h-1.5" : "h-2",
            pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-indigo-500" : pct >= 40 ? "bg-amber-500" : "bg-red-500"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={cn("text-zinc-300 font-medium shrink-0", size === "sm" ? "text-xs" : "text-sm")}>
        {max >= 10 && !Number.isInteger(value) ? value.toFixed(1) : value}/{max}
      </span>
    </div>
  );
}
