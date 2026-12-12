import { CalendarCheck, DoorOpen, UserX, Users } from "lucide-react"

import type { KpiTileProps } from "../../components/ui/KpiTile"
import type { ClinicDashboardData } from "../../hooks/use-clinic-dashboard-data"
import { showCount } from "../format"
import type { WidgetView } from "../types"

/**
 * So với hôm qua chỉ khi dữ liệu 7 ngày đã tải (trang có `clinic-week-chart`).
 * Hôm qua là ngày áp chót của chuỗi 7 ngày. Chuỗi này tính mọi lịch không hủy (có cả "không đến"),
 * còn `todayStats.active` loại cả "không đến", nên số hôm nay có thể thấp hơn một chút so với
 * cùng cách đếm. Dùng nguyên hai số này theo quyết định của spec, không đổi cách đếm.
 */
function todayDelta(clinic: ClinicDashboardData): KpiTileProps["delta"] {
  if (!clinic.today.isLoaded || !clinic.week.isLoaded) return undefined
  const yesterday = clinic.weekly.at(-2)
  if (!yesterday) return undefined
  const diff = clinic.todayStats.active - yesterday.count
  if (diff === 0) return undefined
  return diff > 0
    ? { text: `+${diff} so với hôm qua`, tone: "up" }
    : { text: `−${-diff} so với hôm qua`, tone: "down" }
}

/** `clinic-today-summary`: câu chào và 4 ô số của cơ sở, không có thân. */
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
        sub: `${todayStats.byStage.done} đã xong`,
      },
      {
        label: "Khách đang ở phòng khám",
        icon: Users,
        value: showCount(todayLoaded ? todayStats.inClinic : undefined),
        sub: `${todayStats.byStage.booked} chưa đến`,
      },
      {
        label: "Hủy / không đến",
        icon: UserX,
        value: showCount(
          todayLoaded ? todayStats.cancelled + todayStats.noShow : undefined
        ),
        sub: `${todayStats.cancelled} hủy · ${todayStats.noShow} không đến`,
      },
      {
        label: "Công suất phòng",
        icon: DoorOpen,
        value: clinic.rooms.isLoaded
          ? `${roomStats.occupied}/${roomStats.capacity}`
          : "—",
        sub: `${roomStats.full} phòng đầy · ${roomStats.empty} trống`,
      },
    ]
  },
}
