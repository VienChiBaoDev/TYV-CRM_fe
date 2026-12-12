/**
 * View tạm cho ô trợ lý còn lại (bọc thẻ cũ, chưa có ô số và câu chào).
 * Task 9 thay view; xoá file này khi xong.
 */
import { AssistantCheckInsBody } from "./LegacyBodies"
import type { WidgetView } from "./types"

export const assistantCheckInsView: WidgetView = {
  size: "full",
  Body: AssistantCheckInsBody,
}
