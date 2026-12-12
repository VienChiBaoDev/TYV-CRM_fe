import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { HBarList } from "../../components/ui/HBarList"
import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { CLINIC_FLOW_HEIGHT } from "./clinic-layout"
import { QueryGate } from "./QueryGate"

/** "Quy trình hôm nay" của hàng gọn: 7 bước, mỗi bước một dòng cao 28px. */
export function TodayFlowBody({ input }: { input: WidgetInput }) {
  const { todayStats, today } = input.clinic

  return (
    <SectionCard
      title="Quy trình hôm nay"
      description="Số khách ở từng bước trong ngày"
      className="h-full"
    >
      <QueryGate state={today} height={CLINIC_FLOW_HEIGHT}>
        <HBarList
          dense
          items={FLOW_STEPS.map((step) => ({
            label: step.label,
            value: todayStats.byStage[step.stage],
          }))}
          max={todayStats.active}
        />
      </QueryGate>
    </SectionCard>
  )
}
