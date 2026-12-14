import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { SectionCard } from "../../components/ui/SectionCard"
import { useNow } from "../../hooks/use-now"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { showCount } from "../format"

/** "Tháng {M} của tôi": 4 số của tháng hiện tại, không theo kỳ. Bốn ô giãn đều theo chiều cao thẻ. */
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
      danger: true,
    },
  ]

  return (
    <SectionCard title={`Tháng ${now.getMonth() + 1} của tôi`}>
      <dl className="grid flex-1 grid-cols-2 grid-rows-2 gap-3">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            size="sm"
            className="justify-center gap-0 bg-muted/50 px-3 ring-0"
          >
            <dt className="text-xs text-muted-foreground">{stat.label}</dt>
            <dd
              className={cn(
                "text-[22px] font-bold tabular-nums",
                stat.danger ? "text-destructive" : "text-primary"
              )}
            >
              {showCount(stat.value)}
            </dd>
          </Card>
        ))}
      </dl>
    </SectionCard>
  )
}
