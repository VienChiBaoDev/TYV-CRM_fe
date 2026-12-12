import { DayBarChart } from "../../components/ui/DayBarChart"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { describeDaySeries } from "../format"

/** Chiều cao tối thiểu của thân biểu đồ; biểu đồ giãn theo thẻ bên cạnh (bảng khách) khi thẻ đó cao hơn. */
const CHART_HEIGHT = 200

/** "Lịch hẹn của khách tôi, 7 ngày tới": bắt đầu từ ngày mai, không tô cột nào, cao theo khung bên trái. */
export function UpcomingChartCard({
  byDay,
  className,
}: {
  byDay: AdvisorMyPatientsData["upcoming"]["byDay"]
  className?: string
}) {
  const hasData = byDay.some((day) => day.count > 0)

  return (
    <SectionCard
      title="Lịch hẹn của khách tôi, 7 ngày tới"
      description="Lịch đã đặt hoặc đã xác nhận"
      className={className}
    >
      {hasData ? (
        <DayBarChart
          data={byDay}
          unit="lịch hẹn"
          highlightLast={false}
          labelFormat="weekday"
          height={CHART_HEIGHT}
          fill
          ariaLabel={`Lịch hẹn của khách tôi 7 ngày tới. ${describeDaySeries(byDay, "lịch hẹn")}`}
        />
      ) : (
        <p
          className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground"
          style={{ minHeight: CHART_HEIGHT }}
        >
          Chưa có lịch hẹn nào trong 7 ngày tới.
        </p>
      )}
    </SectionCard>
  )
}
