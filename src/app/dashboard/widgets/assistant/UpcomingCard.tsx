import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import { SectionCard } from "../../components/ui/SectionCard"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import type { AssistantCheckInsData } from "../../types/dashboard"
import { upcomingSlot } from "./assistant-stats"

/** "Lịch hẹn sắp tới của khách tôi": danh sách gọn, giờ và ngày ở bên trái, tên khách và trạng thái ở bên phải. */
export function UpcomingCard({
  upcoming,
  className,
}: {
  upcoming: AssistantCheckInsData["upcoming"]
  className?: string
}) {
  return (
    <SectionCard
      title="Lịch hẹn sắp tới của khách tôi"
      description="Trong 7 ngày tới, đã đặt hoặc đã xác nhận"
      className={className}
    >
      {upcoming.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Không có lịch hẹn nào trong 7 ngày tới.
        </p>
      ) : (
        <ul className="space-y-3">
          {upcoming.map((item) => {
            const slot = upcomingSlot(item.scheduledAt)
            return (
              <li key={item.id} className="flex items-center gap-3 text-[13px]">
                <div className="w-16 shrink-0 rounded-lg bg-muted py-1.5 text-center">
                  <p className="font-bold text-primary tabular-nums">
                    {slot.time}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {slot.day}
                  </p>
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-medium">{item.fullName}</p>
                  <StatusBadge
                    label={APPOINTMENT_STATUS_LABELS[item.status]}
                    tone={APPOINTMENT_STATUS_TONE[item.status]}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}
