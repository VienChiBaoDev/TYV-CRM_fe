import { CardRow } from "../../components/ui/CardRow"
import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { CallListCard } from "./CallListCard"
import { MyPatientsCard } from "./MyPatientsCard"
import { PackagesCard } from "./PackagesCard"
import { UpcomingChartCard } from "./UpcomingChartCard"

/**
 * Thân `advisor-my-patients`: hai hàng 2:1, mỗi hàng hai thẻ cao bằng nhau (spec dashboard 5.8).
 * Hàng 1: việc cần làm (tab gọi tái khám / lịch hẹn sắp tới) và gói đang chạy.
 * Hàng 2: bảng khách tôi đang chăm sóc và biểu đồ lịch hẹn 7 ngày tới, cao theo bảng.
 */
export function AdvisorMyPatientsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["advisor-my-patients"]
  if (!data) {
    return (
      <SectionCard title="Khách tôi đang chăm sóc" className="h-full">
        <p className="text-sm text-muted-foreground">
          Chưa có dữ liệu khách đang chăm sóc.
        </p>
      </SectionCard>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <CardRow ratio="2:1">
        <CallListCard calls={data.calls} upcoming={data.upcoming} />
        <PackagesCard packages={data.packages} />
      </CardRow>
      <CardRow ratio="2:1">
        <MyPatientsCard clinicId={input.clinicId} patients={data.patients} />
        <UpcomingChartCard byDay={data.upcoming.byDay} />
      </CardRow>
    </div>
  )
}
