/**
 * Views tạm cho 2 ô vai trò còn lại (bọc thẻ cũ, chưa có ô số và câu chào).
 * Task 8-9 thay từng view; xoá file này khi xong.
 */
import { AdvisorMyPatientsBody, AssistantCheckInsBody } from "./LegacyBodies"
import type { WidgetView } from "./types"

export const advisorMyPatientsView: WidgetView = {
  size: "full",
  Body: AdvisorMyPatientsBody,
}

export const assistantCheckInsView: WidgetView = {
  size: "full",
  Body: AssistantCheckInsBody,
}
