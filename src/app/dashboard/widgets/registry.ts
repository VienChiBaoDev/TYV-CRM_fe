import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"
import { advisorMyPatientsView } from "./advisor/advisor-my-patients"
import { assistantCheckInsView } from "./assistant/assistant-check-ins"
import { clinicTodaySummaryView } from "./clinic/today-summary"
import { TodayFlowBody } from "./clinic/TodayFlowBody"
import { UpcomingBody } from "./clinic/UpcomingBody"
import { WeekChartBody } from "./clinic/WeekChartBody"
import { doctorAppointmentsView } from "./doctor/doctor-appointments"
import { doctorPrescriptionsView } from "./doctor/doctor-prescriptions"
import { clinicPharmacyView } from "./pharmacy/clinic-pharmacy"
import type { WidgetView } from "./types"

export type { WidgetInput, WidgetSize, WidgetView } from "./types"

/** Cách vẽ từng ô dashboard: ô số, câu chào và thân. Khoá khớp danh mục `DASHBOARD_WIDGETS`. */
export const WIDGET_VIEWS: Record<DashboardWidgetKey, WidgetView> = {
  "clinic-today-summary": clinicTodaySummaryView,
  // Cột lịch hẹn 7 ngày, tô đậm hôm nay.
  "clinic-week-chart": { size: "wide", Body: WeekChartBody },
  // Thanh ngang 7 bước của quy trình trong ngày.
  "clinic-today-flow": { size: "narrow", Body: TodayFlowBody },
  // Bảng khách còn ở bước "Đã đặt", giờ hẹn sớm nhất trước.
  "clinic-upcoming": { size: "wide", Body: UpcomingBody },
  "clinic-pharmacy": clinicPharmacyView,
  "advisor-my-patients": advisorMyPatientsView,
  "doctor-appointments": doctorAppointmentsView,
  "doctor-prescriptions": doctorPrescriptionsView,
  "assistant-check-ins": assistantCheckInsView,
}
