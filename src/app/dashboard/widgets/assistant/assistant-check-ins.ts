import { MapPin, Phone, Truck, TriangleAlert } from "lucide-react"

import type { KpiTileProps } from "../../components/ui/KpiTile"
import { showCount } from "../format"
import type { WidgetInput, WidgetView } from "../types"
import { AssistantCheckInsBody } from "./AssistantCheckInsBody"
import { inClinicBreakdown } from "./assistant-stats"

function tiles({ me }: WidgetInput): KpiTileProps[] {
  const data = me.data["assistant-check-ins"]

  return [
    {
      label: "Cần hỏi thăm",
      icon: Phone,
      value: showCount(data?.total),
      sub: data ? "Mỗi khách một dòng, gộp mọi lý do" : undefined,
    },
    {
      label: "Quá hạn tái khám",
      icon: TriangleAlert,
      value: showCount(data?.counts.followUpOverdue),
      delta:
        data && data.counts.followUpOverdue > 0
          ? { text: "cần gọi trước", tone: "warn" }
          : undefined,
      sub: data
        ? `${data.counts.followUpToday} khách tới hạn hôm nay`
        : undefined,
    },
    {
      label: "Vừa nhận thuốc",
      icon: Truck,
      value: showCount(data?.counts.recentlyShipped),
      sub: data ? "trong 3 ngày gần nhất" : undefined,
    },
    {
      label: "Đang ở phòng khám",
      icon: MapPin,
      value: showCount(data?.inClinic),
      sub: data ? inClinicBreakdown(data.todayStages) : undefined,
    },
  ]
}

/** `assistant-check-ins`: câu chào, 4 ô số và thân 2 hàng (khách cần hỏi thăm kèm lịch sắp tới, khách hôm nay ở bước nào). Luôn là hiện tại. */
export const assistantCheckInsView: WidgetView = {
  size: "full",
  headline: ({ me }) => {
    const data = me.data["assistant-check-ins"]
    if (!data) return null
    return data.total > 0
      ? `Chào bạn, hôm nay có ${showCount(data.total)} khách cần hỏi thăm`
      : "Chào bạn, hôm nay chưa có khách cần hỏi thăm"
  },
  tiles,
  Body: AssistantCheckInsBody,
}
