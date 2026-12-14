import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { PHARMACY_ORDER_NEXT_STATUS } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { useUpdatePharmacyOrderStatusMutation } from "@/app/pharmacy-orders/hooks/use-pharmacy-order-mutations"
import { Button } from "@/components/ui/button"
import { dashboardKeys } from "../../queries/dashboard-query"
import type { PharmacyQueueStatus } from "../../types/dashboard"

/** Nhãn nút theo trạng thái hiện tại của phiếu; bước kế tiếp lấy từ `PHARMACY_ORDER_NEXT_STATUS`. */
const ACTION_LABEL: Record<PharmacyQueueStatus, string> = {
  REPORTED: "Đóng gói",
  PACKING: "Xong đóng gói",
  PACKED: "Gửi khách",
}

/**
 * Nút chuyển phiếu sang bước kế tiếp. Không có nút hủy phiếu ở dashboard.
 * Nhiều phiếu cùng hiện một nhãn nút, nên tên đọc màn hình ghi thêm tên khách: "Đóng gói phiếu của {tên khách}".
 */
export function PharmacyOrderAction({
  id,
  status,
  patientName,
}: {
  id: string
  status: PharmacyQueueStatus
  patientName: string
}) {
  const queryClient = useQueryClient()
  const mutation = useUpdatePharmacyOrderStatusMutation()
  const [refreshing, setRefreshing] = useState(false)
  const next = PHARMACY_ORDER_NEXT_STATUS[status]
  if (!next) return null

  return (
    <Button
      type="button"
      size="lg"
      aria-label={`${ACTION_LABEL[status]} phiếu của ${patientName}`}
      disabled={mutation.isPending || refreshing}
      onClick={() =>
        mutation.mutate(
          { id, status: next },
          {
            onSuccess: () => {
              setRefreshing(true)
              void queryClient
                .invalidateQueries({ queryKey: dashboardKeys.all })
                .finally(() => setRefreshing(false))
            },
          }
        )
      }
    >
      {ACTION_LABEL[status]}
    </Button>
  )
}
