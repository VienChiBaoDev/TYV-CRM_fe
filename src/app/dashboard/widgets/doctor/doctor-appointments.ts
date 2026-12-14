import { CalendarCheck, CircleCheck, Clock, Users } from "lucide-react"

import type { KpiTileProps } from "../../components/ui/KpiTile"
import { showCount } from "../format"
import type { WidgetInput, WidgetView } from "../types"
import { DoctorAppointmentsBody } from "./DoctorAppointmentsBody"
import { waitingStats } from "./doctor-stats"
import { compareToPrevious, PERIOD_WORD } from "../period-copy"

function tiles({ me, period }: WidgetInput): KpiTileProps[] {
  const data = me.data["doctor-appointments"]
  const topPatient = data?.topPatients[0]
  const waiting = data ? waitingStats(data.today) : undefined

  return [
    {
      label: `Lịch khám ${PERIOD_WORD[period]}`,
      icon: CalendarCheck,
      value: showCount(data?.total),
      delta: data
        ? compareToPrevious(data.total, data.previousTotal, period)
        : undefined,
      sub: data ? `${data.byStatus.CANCELLED ?? 0} lịch đã hủy` : undefined,
    },
    {
      label: "Bệnh nhân được hẹn",
      icon: Users,
      value: showCount(data?.patientCount),
      sub:
        topPatient && topPatient.count >= 2
          ? `${topPatient.fullName} hẹn ${topPatient.count} lịch`
          : undefined,
    },
    {
      // Luôn là hôm nay, không đổi theo kỳ.
      label: "Đang chờ / đang khám",
      icon: Clock,
      value: showCount(waiting?.total),
      sub: waiting?.steps
        .map((step) => `${step.label} ${step.count}`)
        .join(" · "),
    },
    {
      label: "Đã khám xong",
      icon: CircleCheck,
      value: showCount(data ? (data.byStatus.DONE ?? 0) : undefined),
      sub: data
        ? `Còn ${(data.byStatus.BOOKED ?? 0) + (data.byStatus.CONFIRMED ?? 0)} lịch chưa đến`
        : undefined,
    },
  ]
}

/** `doctor-appointments`: câu chào, 4 ô số và thân 2 hàng (biểu đồ 14 ngày, trạng thái, danh sách hôm nay, số lịch theo bệnh nhân). */
export const doctorAppointmentsView: WidgetView = {
  size: "full",
  periodic: true,
  headline: ({ me, period }) => {
    const data = me.data["doctor-appointments"]
    if (!data) return null
    return `Chào bác sĩ, ${PERIOD_WORD[period]} bạn có ${showCount(data.patientCount)} bệnh nhân hẹn, ${showCount(data.total)} lịch khám`
  },
  tiles,
  Body: DoctorAppointmentsBody,
}
