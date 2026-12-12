import { DayBarChart } from "../../components/ui/DayBarChart"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { describeDaySeries } from "../format"

/** "Lịch hẹn của khách tôi, 7 ngày tới": bắt đầu từ ngày mai, không tô cột nào. */
export function UpcomingChartCard({
  byDay,
}: {
  byDay: AdvisorMyPatientsData["upcoming"]["byDay"]
}) {
  const hasData = byDay.some((day) => day.count > 0)

  return (
    <SectionCard
      title="Lịch hẹn của khách tôi, 7 ngày tới"
      description="Lịch đã đặt hoặc đã xác nhận"
    >
      {hasData ? (
        <DayBarChart
          data={byDay}
          unit="lịch hẹn"
          highlightLast={false}
          labelFormat="weekday"
          height={200}
          ariaLabel={`Lịch hẹn của khách tôi 7 ngày tới. ${describeDaySeries(byDay, "lịch hẹn")}`}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Chưa có lịch hẹn nào trong 7 ngày tới.
        </p>
      )}
    </SectionCard>
  )
}
