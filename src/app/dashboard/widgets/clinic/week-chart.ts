import type { WidgetView } from "../types"
import { WeekChartBody } from "./WeekChartBody"

/** `clinic-week-chart`: cột lịch hẹn 7 ngày, tô đậm hôm nay. */
export const clinicWeekChartView: WidgetView = {
  size: "wide",
  Body: WeekChartBody,
}
