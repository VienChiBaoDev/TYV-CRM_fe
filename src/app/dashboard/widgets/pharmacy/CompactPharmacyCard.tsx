import { Link } from "react-router-dom"

import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { urlPaths } from "@/constants/urlPaths"
import { HBarList } from "../../components/ui/HBarList"
import { SectionCard } from "../../components/ui/SectionCard"
import type { ClinicPharmacyData } from "../../types/dashboard"

/** Dạng gọn của `clinic-pharmacy`: 3 trạng thái đang xử lý và số phiếu đã gửi hôm nay. */
export function CompactPharmacyCard({ data }: { data: ClinicPharmacyData }) {
  return (
    <SectionCard
      title="Phiếu đóng gói thuốc"
      className="h-full"
      action={
        <Link
          to={urlPaths.pharmacyOrders}
          className="inline-flex h-9 items-center text-sm text-primary hover:underline"
        >
          Xem phiếu đóng gói →
        </Link>
      }
    >
      <HBarList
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
    </SectionCard>
  )
}
