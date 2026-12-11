import { AlertTriangle, Info, ShieldAlert } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Section } from "./ClinicalFields"
import type {
  AlertLevel,
  ClinicalAlert,
} from "@/app/medical-records/utils/clinical-intake"

const LEVEL_STYLE: Record<AlertLevel, { box: string; icon: typeof Info }> = {
  danger: {
    box: "border-red-200 bg-red-50 text-red-800",
    icon: ShieldAlert,
  },
  warn: {
    box: "border-amber-200 bg-amber-50 text-amber-900",
    icon: AlertTriangle,
  },
  info: { box: "border-sky-100 bg-sky-50 text-sky-800", icon: Info },
}

export function ClinicalAlerts({ alerts }: { alerts: ClinicalAlert[] }) {
  if (alerts.length === 0) return null
  const dangerCount = alerts.filter((a) => a.level === "danger").length

  return (
    <Section
      title="Cảnh báo tự động"
      hint={
        dangerCount > 0 ? (
          <Badge className="bg-red-600 text-white">
            {dangerCount} cần báo bác sĩ
          </Badge>
        ) : undefined
      }
    >
      <ul className="space-y-1.5">
        {alerts.map((alert) => {
          const { box, icon: Icon } = LEVEL_STYLE[alert.level]
          return (
            <li
              key={`${alert.level}-${alert.text}`}
              className={cn(
                "flex items-start gap-2 rounded-lg border px-3 py-1.5 text-xs",
                box
              )}
            >
              <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{alert.text}</span>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
