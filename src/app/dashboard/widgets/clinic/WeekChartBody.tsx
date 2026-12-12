import { DayBarChart } from "../../components/ui/DayBarChart"
import { SectionCard } from "../../components/ui/SectionCard"
import { describeDaySeries } from "../format"
import type { WidgetInput } from "../types"
import { QueryGate } from "./QueryGate"

export function WeekChartBody({ input }: { input: WidgetInput }) {
  const { weekly, week } = input.clinic
  const hasData = weekly.some((day) => day.count > 0)

  return (
    <SectionCard
      title="Lịch hẹn 7 ngày gần nhất"
      description="Không tính lịch đã hủy"
      className="h-full"
    >
      <QueryGate state={week} height={220}>
        {hasData ? (
          <DayBarChart
            data={weekly}
            unit="lịch hẹn"
            ariaLabel={`Lịch hẹn 7 ngày gần nhất. ${describeDaySeries(weekly, "lịch hẹn")}`}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Chưa có lịch hẹn trong 7 ngày gần nhất.
          </p>
        )}
      </QueryGate>
    </SectionCard>
  )
}
