import type { WidgetView } from "../types"
import { TodayFlowBody } from "./TodayFlowBody"

/** `clinic-today-flow`: thanh ngang 7 bước của quy trình trong ngày. */
export const clinicTodayFlowView: WidgetView = {
  size: "narrow",
  Body: TodayFlowBody,
}
