import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import { APPOINTMENT_STATUSES } from "@/app/appointments/services/appointmentService"
import { HBarList } from "../../components/ui/HBarList"
import { SectionCard } from "../../components/ui/SectionCard"
import { BADGE_TONE_COLORS } from "../../constants/status-colors"
import type {
  DashboardPeriod,
  DoctorAppointmentsData,
} from "../../types/dashboard"
import { cancelRate } from "./doctor-stats"
import { PERIOD_WORD } from "./period-copy"

/** "Trạng thái lịch {kỳ}": thanh ngang gọn 6 trạng thái (mỗi trạng thái một dòng 28px) và tỉ lệ hủy ở đáy thẻ. */
export function StatusCard({
  byStatus,
  period,
  className,
}: {
  byStatus: DoctorAppointmentsData["byStatus"]
  period: DashboardPeriod
  className?: string
}) {
  const word = PERIOD_WORD[period]
  const rate = cancelRate(byStatus)

  return (
    <SectionCard title={`Trạng thái lịch ${word}`} className={className}>
      {rate === null ? (
        <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          Chưa có lịch khám {word}.
        </p>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-3">
          <HBarList
            dense
            items={APPOINTMENT_STATUSES.map((status) => ({
              label: APPOINTMENT_STATUS_LABELS[status],
              value: byStatus[status] ?? 0,
            }))}
          />
          <p className="text-xs text-muted-foreground">
            Tỉ lệ hủy{" "}
            <b style={{ color: BADGE_TONE_COLORS.danger.color }}>
              {(rate * 100).toLocaleString("vi-VN", {
                maximumFractionDigits: 1,
              })}
              %
            </b>
          </p>
        </div>
      )}
    </SectionCard>
  )
}
