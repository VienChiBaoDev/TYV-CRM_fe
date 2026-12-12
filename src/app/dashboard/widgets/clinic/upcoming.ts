import type { WidgetView } from "../types"
import { UpcomingBody } from "./UpcomingBody"

/** `clinic-upcoming`: bảng khách còn ở bước "Đã đặt", giờ hẹn sớm nhất trước. */
export const clinicUpcomingView: WidgetView = {
  size: "wide",
  Body: UpcomingBody,
}
