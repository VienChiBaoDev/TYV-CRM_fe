import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { BADGE_TONE_COLORS } from "../../constants/status-colors"

export interface KpiTileProps {
  label: string
  value: string
  icon: LucideIcon
  /** Nhãn so sánh kỳ: `up` xanh lá, `down` xám, `warn` cam (nhãn cảnh báo). */
  delta?: { text: string; tone: "up" | "down" | "warn" }
  sub?: string
}

const DELTA_STYLE = {
  up: BADGE_TONE_COLORS.success,
  warn: BADGE_TONE_COLORS.warn,
  down: undefined,
} as const

/** Ô chỉ số: nhãn, ô icon, số lớn, nhãn so sánh kỳ và dòng phụ. */
export function KpiTile({
  label,
  value,
  icon: Icon,
  delta,
  sub,
}: KpiTileProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-[14px] border bg-card p-5 text-card-foreground">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] text-muted-foreground">{label}</span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-accent text-primary">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="text-[34px] leading-none font-bold text-primary tabular-nums">
        {value}
      </p>
      {delta || sub ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {delta ? (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-medium",
                delta.tone === "down" && "bg-muted text-muted-foreground"
              )}
              style={DELTA_STYLE[delta.tone]}
            >
              {delta.text}
            </span>
          ) : null}
          {sub ? <span className="text-muted-foreground">{sub}</span> : null}
        </div>
      ) : null}
    </div>
  )
}
