import type { DashboardPeriod } from "../types/dashboard"

export const PERIOD_LABEL: Record<DashboardPeriod, string> = {
  today: "Hôm nay",
  week: "Tuần này",
  month: "Tháng này",
}

export const PERIODS = Object.keys(PERIOD_LABEL) as DashboardPeriod[]
