/**
 * Thân tạm cho ô trợ lý còn lại: bọc nguyên thẻ cũ cho tới khi Task 9 thay bằng ô mới.
 * Xoá file này (và `legacy.ts`) khi ô đó đã có view thật.
 */
import { AssistantCheckInsCard } from "../components/widgets/AssistantCheckInsCard"
import type { WidgetInput } from "./types"

export function AssistantCheckInsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["assistant-check-ins"]
  return data ? <AssistantCheckInsCard data={data} /> : null
}
