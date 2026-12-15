import { urlPaths } from "@/constants/urlPaths"
import { formatTimeDayMonthVi } from "@/app/dashboard/widgets/format"
import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import { SectionCard } from "../../components/ui/SectionCard"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { ClinicPharmacyData } from "../../types/dashboard"

/** Số dòng của "Đã gửi gần đây" (spec dashboard 5.8). */
const RECENT_SHIPPED_PAGE_SIZE = 5

/** Dòng của "Đã gửi gần đây": tên khách và "mã · bài thuốc" hai dòng, giờ gửi bên phải. */
const RECENT_ROW_HEIGHT = 44
const RECENT_ROW_CLASS = "h-11"

/**
 * "Đã gửi gần đây": 5 phiếu gửi mới nhất (BE chỉ trả đúng 5), mỗi phiếu một dòng cố định; đáy có link "Xem tất cả →" sang trang
 * Phiếu đóng gói thuốc (trang riêng đã có nên không chuyển trang ở đây).
 */
export function RecentShippedCard({
  recent,
}: {
  recent: ClinicPharmacyData["recentShipped"]
}) {
  const paged = usePagedRows(recent, RECENT_SHIPPED_PAGE_SIZE)

  return (
    <SectionCard title="Đã gửi gần đây">
      <FixedList
        rows={RECENT_SHIPPED_PAGE_SIZE}
        rowHeight={RECENT_ROW_HEIGHT}
        empty={recent.length === 0 ? "Chưa có phiếu nào đã gửi." : undefined}
        footer={
          <ListFooter
            paged={paged}
            linkTo={urlPaths.pharmacyOrders}
            label="phiếu đã gửi gần đây"
          />
        }
      >
        <ul className="divide-y">
          {paged.rows.map((order) => {
            const detail = `${order.patientCode} · ${order.prescriptionSummary}`
            return (
              <li
                key={order.id}
                className={cn(
                  "flex items-center justify-between gap-3",
                  RECENT_ROW_CLASS
                )}
              >
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-medium"
                    title={order.patientName}
                  >
                    {order.patientName}
                  </p>
                  <p
                    className="truncate text-xs text-muted-foreground"
                    title={detail}
                  >
                    {detail}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {formatTimeDayMonthVi(order.shippedAt)}
                </span>
              </li>
            )
          })}
        </ul>
      </FixedList>
    </SectionCard>
  )
}
