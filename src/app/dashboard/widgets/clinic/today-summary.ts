import { CalendarCheck, DoorOpen, UserX, Users } from "lucide-react"

import type { KpiTileProps } from "../../components/ui/KpiTile"
import type { ClinicDashboardData } from "../../hooks/use-clinic-dashboard-data"
import { showCount } from "../format"
import type { WidgetView } from "../types"

/**
 * Nhãn so với hôm qua, chỉ khi dữ liệu 7 ngày đã tải (trang có `clinic-week-chart`).
 * Là hôm nay trừ hôm qua, lấy từ hai điểm cuối của chính chuỗi 7 ngày (cùng cách đếm: mọi lịch
 * không hủy, có cả "không đến"). Số lớn của ô là `todayStats.active` (loại cả "không đến") nên có
 * thể thấp hơn điểm cuối của chuỗi; nhãn so hai ngày với nhau, không phải hiệu của số lớn.
 */
function todayDelta(clinic: ClinicDashboardData): KpiTileProps["delta"] {
  if (!clinic.today.isLoaded || !clinic.week.isLoaded) return undefined
  const today = clinic.weekly.at(-1)
  const yesterday = clinic.weekly.at(-2)
  if (!today || !yesterday) return undefined
  const diff = today.count - yesterday.count
  if (diff === 0) return undefined
  return diff > 0
    ? { text: `+${diff} so với hôm qua`, tone: "up" }
    : { text: `−${-diff} so với hôm qua`, tone: "down" }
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
