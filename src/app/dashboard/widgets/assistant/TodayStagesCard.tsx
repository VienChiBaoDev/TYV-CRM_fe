import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { cn } from "@/lib/utils"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AssistantCheckInsData } from "../../types/dashboard"
import { todayStagesTotal } from "./assistant-stats"

/**
 * "Khách của tôi hôm nay đang ở bước nào": dải gọn 7 ô theo `FLOW_STEPS` (một hàng từ `xl`, hẹp hơn thì 4 ô một hàng),
 * mỗi ô một bước với số khách; bước có khách được tô đậm. Ô cao 56px.
 */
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
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
          {FLOW_STEPS.map((step, index) => {
            const count = todayStages[step.stage]
            const active = count > 0
            return (
              <li
                key={step.stage}
                className={cn(
                  "flex h-14 items-center justify-between gap-2 rounded-[10px] px-3",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <span className={cn("min-w-0 text-xs", active && "opacity-80")}>
                  {index + 1}. {step.label}
                </span>
                <span className="text-2xl leading-none font-bold tabular-nums">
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
