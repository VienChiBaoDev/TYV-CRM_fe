import { format } from "date-fns"

import { SectionCard } from "../../components/ui/SectionCard"
import { BADGE_TONE_COLORS } from "../../constants/status-colors"
import { useNow } from "../../hooks/use-now"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { showCount } from "../format"

/** "Tháng {M} của tôi": 4 số của tháng hiện tại, không theo kỳ. */
export function MonthCard({
  month,
}: {
  month: DoctorAppointmentsData["month"]
}) {
  const now = useNow()
  const stats = [
    { label: "Lịch khám", value: month.total },
    { label: "Bệnh nhân", value: month.patientCount },
    { label: "Đã khám xong", value: month.done },
    {
      label: "Hủy / không đến",
      value: month.cancelledOrNoShow,
      color: BADGE_TONE_COLORS.danger.color,
    },
  ]

  return (
    <SectionCard title={`Tháng ${format(now, "M")} của tôi`}>
      <dl className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-[10px] bg-muted/50 p-3">
            <dt className="text-xs text-muted-foreground">{stat.label}</dt>
            <dd
              className="text-[22px] font-bold text-primary tabular-nums"
              style={stat.color ? { color: stat.color } : undefined}
            >
              {showCount(stat.value)}
            </dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  )
}
