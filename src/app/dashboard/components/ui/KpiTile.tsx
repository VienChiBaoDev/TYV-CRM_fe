import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { BADGE_TONE_CLASS } from "./badge-tone"

export interface KpiTileProps {
  label: string
  value: string
  icon: LucideIcon
  /** Nhãn so sánh kỳ: `up` xanh lá, `down` xám, `warn` cam (nhãn cảnh báo). */
  delta?: { text: string; tone: "up" | "down" | "warn" }
  sub?: string
}

const DELTA_CLASS = {
  up: BADGE_TONE_CLASS.success,
  warn: BADGE_TONE_CLASS.warn,
  down: "border-transparent bg-muted text-muted-foreground",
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
    <Card className="min-w-0 gap-3 [--card-spacing:--spacing(5)]">
      <CardHeader className="gap-3 has-data-[slot=card-description]:grid-rows-[auto]">
        <CardDescription className="text-[13px]">{label}</CardDescription>
        <CardAction className="row-span-1 flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
          <Icon className="size-[18px]" aria-hidden="true" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-[34px] leading-none font-bold text-primary tabular-nums">
          {value}
        </p>
        {delta || sub ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {delta ? (
              <Badge
                variant="outline"
                className={cn("py-px", DELTA_CLASS[delta.tone])}
              >
                {delta.text}
              </Badge>
            ) : null}
            {sub ? <span className="text-muted-foreground">{sub}</span> : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
