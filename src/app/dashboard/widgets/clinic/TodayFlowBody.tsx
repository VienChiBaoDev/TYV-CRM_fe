import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { HBarList } from "../../components/ui/HBarList"
import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { QueryGate } from "./QueryGate"

export function TodayFlowBody({ input }: { input: WidgetInput }) {
  const { todayStats, today } = input.clinic

  return (
    <SectionCard
      title="Quy trình hôm nay"
      description="Số khách ở từng bước trong ngày"
      className="h-full"
    >
      <QueryGate state={today} height={240}>
        <HBarList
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
