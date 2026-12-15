import { CalendarCheck, DoorOpen, UserX, Users } from "lucide-react"

import type { KpiTileProps } from "../../components/ui/KpiTile"
import type { ClinicDashboardData } from "../../hooks/use-clinic-dashboard-data"
import { showCount } from "../format"
import { compareToPrevious } from "../period-copy"
import type { WidgetView } from "../types"

/**
 * So số lịch hôm nay với hôm qua khi đã tải đủ dữ liệu. Cả hai cùng loại lịch hủy và không đến.
 */
function todayDelta(clinic: ClinicDashboardData): KpiTileProps["delta"] {
  if (!clinic.today.isLoaded || clinic.yesterdayActive === undefined) {
    return undefined
  }
  return compareToPrevious(
    clinic.todayStats.active,
    clinic.yesterdayActive,
    "today"
  )
}

/**
 * `clinic-today-summary`: câu chào và 4 ô số của cơ sở, không có thân. Ô chưa có số (đang tải hoặc lỗi, hiện "—")
 * thì không có dòng phụ, để "0 đã xong" hay "0 phòng đầy · 0 trống" không hiện dưới một dấu gạch.
 */
export const clinicTodaySummaryView: WidgetView = {
  size: "full",
  headline: ({ clinic }) =>
    clinic.today.isLoaded
      ? `Hôm nay cơ sở có ${clinic.todayStats.active} lịch hẹn`
      : null,
  tiles: ({ clinic }) => {
    const { todayStats, roomStats } = clinic
    const todayLoaded = clinic.today.isLoaded
    return [
      {
        label: "Lịch hẹn hôm nay",
        icon: CalendarCheck,
        value: showCount(todayLoaded ? todayStats.active : undefined),
        delta: todayDelta(clinic),
        sub: todayLoaded ? `${todayStats.byStage.done} đã xong` : undefined,
      },
      {
        label: "Khách đang ở phòng khám",
        icon: Users,
        value: showCount(todayLoaded ? todayStats.inClinic : undefined),
        sub: todayLoaded ? `${todayStats.byStage.booked} chưa đến` : undefined,
      },
      {
        label: "Hủy / không đến",
        icon: UserX,
        value: showCount(
          todayLoaded ? todayStats.cancelled + todayStats.noShow : undefined
        ),
        sub: todayLoaded
          ? `${todayStats.cancelled} hủy · ${todayStats.noShow} không đến`
          : undefined,
      },
      {
        label: "Công suất phòng",
        icon: DoorOpen,
        value: clinic.rooms.isLoaded
          ? `${roomStats.occupied}/${roomStats.capacity}`
          : "—",
        sub: clinic.rooms.isLoaded
          ? `${roomStats.full} phòng đầy · ${roomStats.empty} trống`
          : undefined,
      },
    ]
  },
}
