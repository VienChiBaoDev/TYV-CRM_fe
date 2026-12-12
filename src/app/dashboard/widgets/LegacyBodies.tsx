/**
 * Thân tạm cho 2 ô vai trò còn lại: bọc nguyên các thẻ cũ cho tới khi Task 8-9 thay bằng ô mới.
 * Xoá file này (và `legacy.ts`) khi cả 2 ô đã có view thật.
 */
import { AdvisorMyPatientsCard } from "../components/widgets/AdvisorMyPatientsCard"
import { AssistantCheckInsCard } from "../components/widgets/AssistantCheckInsCard"
import type { WidgetInput } from "./types"

export function AdvisorMyPatientsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["advisor-my-patients"]
  return data ? <AdvisorMyPatientsCard data={data} /> : null
}

export function AssistantCheckInsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["assistant-check-ins"]
  return data ? <AssistantCheckInsCard data={data} /> : null
}
