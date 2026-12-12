import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { urlPaths } from "@/constants/urlPaths"
import { FixedList } from "../../components/ui/FixedList"
import { HBarList } from "../../components/ui/HBarList"
import { ListFooter } from "../../components/ui/ListFooter"
import { SectionCard } from "../../components/ui/SectionCard"
import type { ClinicPharmacyData } from "../../types/dashboard"

/**
 * Dạng gọn của `clinic-pharmacy`: 3 trạng thái đang xử lý và số phiếu đã gửi hôm nay, các mục cách đều nhau theo chiều cao
 * thẻ (cao bằng "Khách sắp đến" bên cạnh). Đáy có link "Xem tất cả →" sang trang Phiếu đóng gói thuốc.
 */
export function CompactPharmacyCard({ data }: { data: ClinicPharmacyData }) {
  const pending =
    data.byStatus.REPORTED + data.byStatus.PACKING + data.byStatus.PACKED

  return (
    <SectionCard title="Phiếu đóng gói thuốc" className="h-full">
      <FixedList
        rows={4}
        rowHeight={44}
        footer={
          <ListFooter
            summary={
              pending > 0
                ? `${pending} phiếu đang chờ xử lý`
                : "Không có phiếu nào đang chờ"
            }
            linkTo={urlPaths.pharmacyOrders}
            label="phiếu đóng gói thuốc"
          />
        }
      >
        <HBarList
          spread
          items={[
            {
              label: PHARMACY_ORDER_STATUS_LABEL.REPORTED,
              value: data.byStatus.REPORTED,
            },
            {
              label: PHARMACY_ORDER_STATUS_LABEL.PACKING,
              value: data.byStatus.PACKING,
            },
            {
              label: PHARMACY_ORDER_STATUS_LABEL.PACKED,
              value: data.byStatus.PACKED,
            },
            { label: "Đã gửi hôm nay", value: data.shippedToday },
          ]}
        />
      </FixedList>
    </SectionCard>
  )
}
