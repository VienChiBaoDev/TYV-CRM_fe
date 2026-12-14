import { DayBarChart } from "../../components/ui/DayBarChart"
import { SectionCard } from "../../components/ui/SectionCard"
import { describeDaySeries } from "../format"
import type { WidgetInput } from "../types"
import { QueryGate } from "./QueryGate"

/** Chiều cao tối thiểu của biểu đồ 7 ngày ở hàng gọn (spec 5.8: khoảng 180px), và của khung chờ cùng chỗ. */
const CLINIC_CHART_HEIGHT = 180

/** "Lịch hẹn 7 ngày gần nhất" của hàng gọn (spec dashboard 5.8): biểu đồ cao tối thiểu 180px, giãn theo thẻ "Quy trình hôm nay" bên cạnh. */
export function WeekChartBody({ input }: { input: WidgetInput }) {
  const { weekly, week } = input.clinic
  const hasData = weekly.some((day) => day.count > 0)

  return (
    <SectionCard
      title="Lịch hẹn 7 ngày gần nhất"
      description="Không tính lịch đã hủy"
      className="h-full"
    >
      <QueryGate state={week} height={CLINIC_CHART_HEIGHT}>
        {hasData ? (
          <DayBarChart
            data={weekly}
            unit="lịch hẹn"
            height={CLINIC_CHART_HEIGHT}
            fill
            ariaLabel={`Lịch hẹn 7 ngày gần nhất. ${describeDaySeries(weekly, "lịch hẹn")}`}
          />
        ) : (
          <p
            className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground"
            style={{ minHeight: CLINIC_CHART_HEIGHT }}
          >
            Chưa có lịch hẹn trong 7 ngày gần nhất.
          </p>
        )}
      </QueryGate>
    </SectionCard>
  )
}
