import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { CheckInListCard } from "./CheckInListCard"
import { TodayStagesCard } from "./TodayStagesCard"
import { UpcomingCard } from "./UpcomingCard"

/** Thân `assistant-check-ins`: hàng 1 là khách cần hỏi thăm (4 tab lý do) và lịch hẹn sắp tới; hàng 2 là khách hôm nay ở bước nào. */
export function AssistantCheckInsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["assistant-check-ins"]
  if (!data) {
    return (
      <SectionCard title="Khách cần hỏi thăm" className="h-full">
        <p className="text-sm text-muted-foreground">
          Chưa có dữ liệu khách cần hỏi thăm.
        </p>
      </SectionCard>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-4">
        <CheckInListCard data={data} className="flex-[2_1_560px]" />
        <UpcomingCard upcoming={data.upcoming} className="flex-[1_1_300px]" />
      </div>
      <TodayStagesCard todayStages={data.todayStages} />
    </div>
  )
}
