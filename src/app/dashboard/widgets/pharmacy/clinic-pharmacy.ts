import { BellRing, Package, Pill, Truck } from "lucide-react"

import type { KpiTileProps } from "../../components/ui/KpiTile"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { showCount } from "../format"
import type { WidgetInput, WidgetSize, WidgetView } from "../types"
import { ClinicPharmacyBody } from "./ClinicPharmacyBody"
import { isCompact, pharmacyData } from "./pharmacy-input"

function compactTiles(
  input: WidgetInput,
  data: ClinicPharmacyData | undefined
): KpiTileProps[] {
  return [
    {
      label: "Phiếu thuốc chờ gửi",
      icon: Pill,
      value: showCount(data?.queue.total),
      // `patientsTotal` chỉ có khi người dùng đủ quyền xem khách; không thì "—".
      sub: `Tổng khách hàng: ${showCount(input.clinic.patientsTotal)}`,
    },
  ]
}

function fullTiles(data: ClinicPharmacyData | undefined): KpiTileProps[] {
  return [
    {
      label: "Đã báo, chưa làm",
      icon: BellRing,
      value: showCount(data?.byStatus.REPORTED),
    },
    {
      label: "Đang xử lý",
      icon: Package,
      value: showCount(data?.byStatus.PACKING),
    },
    {
      label: "Đã giao hôm nay",
      icon: Truck,
      value: showCount(data?.shippedToday),
    },
  ]
}

/** `clinic-pharmacy`: dạng gọn (1 ô số + thân hẹp) hoặc đầy đủ (3 ô số + thân cả hàng), dữ liệu từ `/dashboard/me`. */
export const clinicPharmacyView: WidgetView = {
  size: (input): WidgetSize => (isCompact(input) ? "narrow" : "full"),
  headline: (input) => {
    const data = pharmacyData(input)
    if (isCompact(input) || !data) return null
    return data.queue.total > 0
      ? `${data.queue.total} phiếu thuốc đang chờ bạn xử lý`
      : "Không có phiếu thuốc nào đang chờ"
  },
  tiles: (input) => {
    const data = pharmacyData(input)
    return isCompact(input) ? compactTiles(input, data) : fullTiles(data)
  },
  Body: ClinicPharmacyBody,
}
