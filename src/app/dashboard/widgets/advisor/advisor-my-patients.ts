import { CalendarDays, Package, PhoneCall, Users } from "lucide-react"

import { formatTimeDayMonthVi } from "@/lib/date-vi"
import type { KpiTileProps } from "../../components/ui/KpiTile"
import { showCount } from "../format"
import type { WidgetInput, WidgetView } from "../types"
import { AdvisorMyPatientsBody } from "./AdvisorMyPatientsBody"

function tiles({ me }: WidgetInput): KpiTileProps[] {
  const data = me.data["advisor-my-patients"]
  const nearest = data?.upcoming.items[0]

  return [
    {
      label: "Khách đang chăm sóc",
      icon: Users,
      value: showCount(data?.total),
      delta:
        data && data.newThisMonth > 0
          ? { text: `+${data.newThisMonth} tháng này`, tone: "up" }
          : undefined,
      // Dòng phụ đi cùng nhãn tăng: "+5 tháng này · khách mới tạo hồ sơ".
      sub: data && data.newThisMonth > 0 ? "khách mới tạo hồ sơ" : undefined,
    },
    {
      label: "Cần gọi tái khám",
      icon: PhoneCall,
      value: showCount(
        data ? data.followUp.overdue + data.followUp.dueToday : undefined
      ),
      delta:
        data && data.followUp.overdue > 0
          ? { text: `${data.followUp.overdue} quá hạn`, tone: "warn" }
          : undefined,
      sub: data ? `${data.followUp.dueToday} tới hạn hôm nay` : undefined,
    },
    {
      label: "Gói dịch vụ đang chạy",
      icon: Package,
      value: showCount(data?.packages.active),
      sub: data ? `${data.packages.remainingSessions} buổi còn lại` : undefined,
    },
    {
      label: "Lịch hẹn 7 ngày tới",
      icon: CalendarDays,
      value: showCount(data?.upcoming.total),
      sub: nearest
        ? `Gần nhất ${formatTimeDayMonthVi(nearest.scheduledAt)} · ${nearest.fullName}`
        : undefined,
    },
  ]
}

/** `advisor-my-patients`: câu chào, 4 ô số và thân 2 hàng 2:1 cao bằng nhau (việc cần làm và gói; bảng khách và biểu đồ 7 ngày tới). Luôn là hiện tại. */
export const advisorMyPatientsView: WidgetView = {
  size: "full",
  headline: ({ me }) => {
    const data = me.data["advisor-my-patients"]
    if (!data) return null
    return data.calls.total > 0
      ? `Chào bạn, có ${showCount(data.calls.total)} khách cần gọi tái khám`
      : "Chào bạn, hôm nay chưa có khách cần gọi tái khám"
  },
  tiles,
  Body: AdvisorMyPatientsBody,
}
