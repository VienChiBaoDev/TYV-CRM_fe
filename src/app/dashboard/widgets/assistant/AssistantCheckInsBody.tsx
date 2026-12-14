import { CardRow } from "../../components/ui/CardRow"
import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { CheckInListCard } from "./CheckInListCard"
import { TodayStagesCard } from "./TodayStagesCard"
import { UpcomingCard } from "./UpcomingCard"

/** Thân `assistant-check-ins`: hàng 1 (2:1, cao bằng nhau) là khách cần hỏi thăm theo 4 tab lý do và lịch hẹn sắp tới; hàng 2 là dải 7 bước hôm nay. */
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
      <CardRow ratio="2:1">
        <CheckInListCard clinicId={input.clinicId} data={data} />
        <UpcomingCard upcoming={data.upcoming} />
      </CardRow>
      <TodayStagesCard todayStages={data.todayStages} />
    </div>
  )
}
