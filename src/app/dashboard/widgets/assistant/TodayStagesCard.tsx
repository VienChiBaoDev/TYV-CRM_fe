import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { cn } from "@/lib/utils"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AssistantCheckInsData } from "../../types/dashboard"
import { todayStagesTotal } from "./assistant-stats"

/** "Khách của tôi hôm nay đang ở bước nào": 7 ô theo `FLOW_STEPS`, mỗi ô một bước với số khách; bước có khách được tô đậm. */
export function TodayStagesCard({
  todayStages,
}: {
  todayStages: AssistantCheckInsData["todayStages"]
}) {
  const total = todayStagesTotal(todayStages)

  return (
    <SectionCard
      title="Khách của tôi hôm nay đang ở bước nào"
      description={
        total > 0 ? `${total} khách của bạn có lịch hẹn hôm nay` : undefined
      }
    >
      {total === 0 ? (
        <p className="text-sm text-muted-foreground">
          Hôm nay chưa có khách nào của bạn có lịch hẹn.
        </p>
      ) : (
        <ol className="grid [grid-template-columns:repeat(auto-fit,minmax(120px,1fr))] gap-2">
          {FLOW_STEPS.map((step, index) => {
            const count = todayStages[step.stage]
            const active = count > 0
            return (
              <li
                key={step.stage}
                className={cn(
                  "flex flex-col gap-1 rounded-[10px] p-3",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <span className={cn("text-xs", active && "opacity-80")}>
                  {index + 1}. {step.label}
                </span>
                <span className="text-2xl leading-tight font-bold tabular-nums">
                  {count}
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </SectionCard>
  )
}
