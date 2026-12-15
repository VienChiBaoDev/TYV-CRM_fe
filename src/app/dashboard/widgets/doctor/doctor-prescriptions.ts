import { Pill } from "lucide-react"

import { showCount } from "../format"
import type { WidgetView } from "../types"
import { compareToPrevious } from "../period-copy"

/** `doctor-prescriptions`: chỉ góp ô số "Đơn thuốc đã kê", không có thân (nên `size` không dùng tới). */
export const doctorPrescriptionsView: WidgetView = {
  size: "narrow",
  periodic: true,
  tiles: ({ me, period }) => {
    const data = me.data["doctor-prescriptions"]
    return [
      {
        label: "Đơn thuốc đã kê",
        icon: Pill,
        value: showCount(data?.total),
        delta: data
          ? compareToPrevious(data.total, data.previousTotal, period)
          : undefined,
        sub: data ? `Tháng này ${data.monthTotal} đơn` : undefined,
      },
    ]
  },
}
