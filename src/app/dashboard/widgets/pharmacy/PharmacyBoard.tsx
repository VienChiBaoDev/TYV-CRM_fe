import { CardRow } from "../../components/ui/CardRow"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { PharmacyQueueTable } from "./PharmacyQueueTable"
import { RecentShippedCard } from "./RecentShippedCard"
import { ShippedChartCard } from "./ShippedChartCard"

/**
 * Dạng đầy đủ của `clinic-pharmacy` (Dược sĩ): một hàng 2:1 cao bằng nhau. Trái là hàng chờ; phải là biểu đồ phiếu gửi 7 ngày
 * (gọn, giãn theo chiều cao còn lại) xếp trên "Đã gửi gần đây". Số theo trạng thái đã có ở các ô số nên không lặp lại thành thẻ.
 */
export function PharmacyBoard({ data }: { data: ClinicPharmacyData }) {
  return (
    <CardRow ratio="2:1">
      <PharmacyQueueTable queue={data.queue} />
      <div className="flex flex-col gap-4">
        <ShippedChartCard shippedByDay={data.shippedByDay} />
        <RecentShippedCard recent={data.recentShipped} />
      </div>
    </CardRow>
  )
}
