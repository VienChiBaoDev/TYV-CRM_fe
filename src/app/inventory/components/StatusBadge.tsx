import { cn } from "@/lib/utils"

const TONE_CLASS = {
  ok: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-red-50 text-red-700",
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: keyof typeof TONE_CLASS
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASS[tone]
      )}
    >
      {children}
    </span>
  )
}
