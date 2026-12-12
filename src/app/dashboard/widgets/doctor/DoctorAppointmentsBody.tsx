import { CardRow } from "../../components/ui/CardRow"
import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { AppointmentListsCard } from "./AppointmentListsCard"
import { MonthCard } from "./MonthCard"
import { PatientCountsCard } from "./PatientCountsCard"
import { StatusCard } from "./StatusCard"
import { TrendCard } from "./TrendCard"

/**
 * Thân `doctor-appointments`: hàng 1 (2:1, cao bằng nhau) là danh sách lịch hôm nay / tái khám tới hạn và số lịch theo bệnh nhân;
 * hàng 2 gọn (2:1:1) là biểu đồ 14 ngày, trạng thái lịch và tháng này.
 */
export function DoctorAppointmentsBody({ input }: { input: WidgetInput }) {
  const data = input.me.data["doctor-appointments"]
  if (!data) {
    return (
      <SectionCard title="Lịch khám của tôi" className="h-full">
        <p className="text-sm text-muted-foreground">
          Chưa có dữ liệu lịch khám.
        </p>
      </SectionCard>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <CardRow ratio="2:1">
        <AppointmentListsCard
          today={data.today}
          followUpsDue={data.followUpsDue}
        />
        <PatientCountsCard patients={data.topPatients} period={input.period} />
      </CardRow>
      <CardRow ratio="2:1:1">
        <TrendCard trend={data.trend} />
        <StatusCard byStatus={data.byStatus} period={input.period} />
        <MonthCard month={data.month} />
      </CardRow>
    </div>
  )
}
