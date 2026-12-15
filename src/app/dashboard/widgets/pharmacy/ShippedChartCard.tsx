import { DayBarChart } from "../../components/ui/DayBarChart"
import { SectionCard } from "../../components/ui/SectionCard"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { describeDaySeries } from "../format"

/** Chiều cao tối thiểu của biểu đồ gửi 7 ngày (thẻ giãn theo cột trái). */
const SHIPPED_CHART_HEIGHT = 140

/** "Phiếu đã gửi, 7 ngày gần nhất": cột hôm nay đậm; biểu đồ lấy phần cao còn lại của cột phải, tối thiểu 140px. */
export function ShippedChartCard({
  shippedByDay,
}: {
  shippedByDay: ClinicPharmacyData["shippedByDay"]
}) {
  const hasShipped = shippedByDay.some((day) => day.count > 0)

  return (
    <SectionCard title="Phiếu đã gửi, 7 ngày gần nhất" className="flex-1">
      {hasShipped ? (
        <DayBarChart
          data={shippedByDay}
          unit="phiếu"
          height={SHIPPED_CHART_HEIGHT}
          fill
          ariaLabel={`Phiếu đã gửi 7 ngày gần nhất. ${describeDaySeries(shippedByDay, "phiếu")}`}
        />
      ) : (
        <p
          className="flex flex-1 items-center justify-center text-center text-sm text-muted-foreground"
          style={{ minHeight: SHIPPED_CHART_HEIGHT }}
        >
          Chưa có phiếu nào đã gửi trong 7 ngày.
        </p>
      )}
    </SectionCard>
  )
}
