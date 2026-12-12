import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { AppointmentListsCard } from "./AppointmentListsCard"
import { MonthCard } from "./MonthCard"
import { PatientCountsCard } from "./PatientCountsCard"
import { StatusCard } from "./StatusCard"
import { TrendCard } from "./TrendCard"

/** Thân `doctor-appointments`: hàng 1 là biểu đồ 14 ngày và trạng thái lịch; hàng 2 là danh sách và cột tháng này. */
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
      <div className="flex flex-wrap gap-4">
        <TrendCard trend={data.trend} className="flex-[2_1_560px]" />
        <StatusCard
          byStatus={data.byStatus}
          period={input.period}
          className="flex-[1_1_300px]"
        />
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <AppointmentListsCard
          today={data.today}
          followUpsDue={data.followUpsDue}
          className="flex-[2_1_560px]"
        />
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <MonthCard month={data.month} />
          <PatientCountsCard
            patients={data.topPatients}
            period={input.period}
          />
        </div>
      </div>
    </div>
  )
}
