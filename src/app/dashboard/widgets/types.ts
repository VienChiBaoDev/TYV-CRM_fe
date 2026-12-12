import type { ComponentType } from "react"

import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"
import type { ClinicDashboardData } from "../hooks/use-clinic-dashboard-data"
import type { DashboardMeResponse, DashboardPeriod } from "../types/dashboard"
import type { KpiTileProps } from "../components/ui/KpiTile"

export type WidgetSize = "full" | "wide" | "narrow"

export interface WidgetInput {
  me: DashboardMeResponse
  clinic: ClinicDashboardData
  period: DashboardPeriod
  widgets: DashboardWidgetKey[]
}

export interface WidgetView {
  /**
   * `full` chiếm cả hàng, `wide` là `flex: 2 1 560px`, `narrow` là `flex: 1 1 300px`.
   * Ô có hai dạng (như `clinic-pharmacy`) cho một hàm để chọn cỡ theo dạng đang hiện.
   */
  size: WidgetSize | ((input: WidgetInput) => WidgetSize)
  /** Có thì header hiện chọn kỳ. */
  periodic?: boolean
  tiles?: (input: WidgetInput) => KpiTileProps[]
  headline?: (input: WidgetInput) => string | null
  Body?: ComponentType<{ input: WidgetInput }>
}

export function resolveWidgetSize(
  view: WidgetView,
  input: WidgetInput
): WidgetSize {
  return typeof view.size === "function" ? view.size(input) : view.size
}
