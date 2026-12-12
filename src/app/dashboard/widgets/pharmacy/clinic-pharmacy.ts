import { BellRing, Package, PackageCheck, Pill, Truck } from "lucide-react"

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
  const pending = data
    ? data.byStatus.REPORTED + data.byStatus.PACKING + data.byStatus.PACKED
    : undefined
  return [
    {
      label: "Phiếu thuốc chờ gửi",
      icon: Pill,
      value: showCount(pending),
      // `patientsTotal` chỉ có khi người dùng đủ quyền xem khách; không thì "—".
      sub: `Tổng khách hàng: ${showCount(input.clinic.patientsTotal)}`,
    },
  ]
}

function fullTiles(data: ClinicPharmacyData | undefined): KpiTileProps[] {
  return [
    {
      label: "Đã báo, chờ đóng gói",
      icon: BellRing,
      value: showCount(data?.byStatus.REPORTED),
    },
    {
      label: "Đang đóng gói",
      icon: Package,
      value: showCount(data?.byStatus.PACKING),
    },
    {
      label: "Đã đóng gói, chờ gửi",
      icon: PackageCheck,
      value: showCount(data?.byStatus.PACKED),
    },
    {
      label: "Đã gửi hôm nay",
      icon: Truck,
      value: showCount(data?.shippedToday),
    },
  ]
}

/** `clinic-pharmacy`: dạng gọn (1 ô số + thân hẹp) hoặc đầy đủ (4 ô số + thân cả hàng), dữ liệu từ `/dashboard/me`. */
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
