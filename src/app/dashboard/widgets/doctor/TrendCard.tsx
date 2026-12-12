import { DayBarChart } from "../../components/ui/DayBarChart"
import { SectionCard } from "../../components/ui/SectionCard"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { describeDaySeries } from "../format"

/** Thân biểu đồ của hàng gọn (spec dashboard 5.8): cao tối thiểu 180px, giãn theo thẻ bên cạnh. */
const CHART_HEIGHT = 180

/** "Lịch khám của tôi, 14 ngày gần nhất": cột hôm nay đậm, không theo kỳ. */
export function TrendCard({
  trend,
  className,
}: {
  trend: DoctorAppointmentsData["trend"]
  className?: string
}) {
  const hasData = trend.some((day) => day.count > 0)

  return (
    <SectionCard
      title="Lịch khám của tôi, 14 ngày gần nhất"
      description="Không tính lịch đã hủy · cột đậm là hôm nay"
      className={className}
    >
      {hasData ? (
        <DayBarChart
          data={trend}
          unit="lịch khám"
          height={CHART_HEIGHT}
          fill
          ariaLabel={`Lịch khám của tôi 14 ngày gần nhất. ${describeDaySeries(trend, "lịch khám")}`}
        />
      ) : (
        <p
          className="flex flex-1 items-center justify-center text-sm text-muted-foreground"
          style={{ minHeight: CHART_HEIGHT }}
        >
          Chưa có lịch khám trong 14 ngày gần nhất.
        </p>
      )}
    </SectionCard>
  )
}
