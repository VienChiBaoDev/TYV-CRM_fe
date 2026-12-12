import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { CallListCard } from "./CallListCard"
import { MyPatientsCard } from "./MyPatientsCard"
import { PackagesCard } from "./PackagesCard"
import { UpcomingChartCard } from "./UpcomingChartCard"

/** Thân `advisor-my-patients`: hàng 1 là việc cần làm và gói đang chạy; hàng 2 là bảng khách; hàng 3 là biểu đồ 7 ngày tới. */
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
      <div className="flex flex-wrap items-start gap-4">
        <CallListCard
          calls={data.calls}
          upcoming={data.upcoming}
          className="flex-[2_1_560px]"
        />
        <PackagesCard packages={data.packages} className="flex-[1_1_300px]" />
      </div>
      <MyPatientsCard patients={data.patients} />
      <UpcomingChartCard byDay={data.upcoming.byDay} />
    </div>
  )
}
