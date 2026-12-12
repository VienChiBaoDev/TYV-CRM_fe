import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"
import { advisorMyPatientsView } from "./advisor/advisor-my-patients"
import { assistantCheckInsView } from "./assistant/assistant-check-ins"
import { clinicTodayFlowView } from "./clinic/today-flow"
import { clinicTodaySummaryView } from "./clinic/today-summary"
import { clinicUpcomingView } from "./clinic/upcoming"
import { clinicWeekChartView } from "./clinic/week-chart"
import { doctorAppointmentsView } from "./doctor/doctor-appointments"
import { doctorPrescriptionsView } from "./doctor/doctor-prescriptions"
import { clinicPharmacyView } from "./pharmacy/clinic-pharmacy"
import type { WidgetView } from "./types"

export type { WidgetInput, WidgetSize, WidgetView } from "./types"

/** Cách vẽ từng ô dashboard: ô số, câu chào và thân. Khoá khớp danh mục `DASHBOARD_WIDGETS`. */
export const WIDGET_VIEWS: Record<DashboardWidgetKey, WidgetView> = {
  "clinic-today-summary": clinicTodaySummaryView,
  "clinic-week-chart": clinicWeekChartView,
  "clinic-today-flow": clinicTodayFlowView,
  "clinic-upcoming": clinicUpcomingView,
  "clinic-pharmacy": clinicPharmacyView,
  "advisor-my-patients": advisorMyPatientsView,
  "doctor-appointments": doctorAppointmentsView,
  "doctor-prescriptions": doctorPrescriptionsView,
  "assistant-check-ins": assistantCheckInsView,
}
