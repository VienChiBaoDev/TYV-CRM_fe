import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { urlPaths } from "@/constants/urlPaths"

/**
 * Mở phiếu ở trang Phiếu đóng gói thuốc để hoàn thành bước (cần người thực hiện + ảnh nên không làm nhanh tại dashboard).
 * Nhiều phiếu cùng một nhãn nút, nên tên đọc màn hình ghi thêm tên khách.
 */
export function PharmacyOrderAction({
  id,
  patientName,
}: {
  id: string
  patientName: string
}) {
  return (
    <Button asChild size="lg" aria-label={`Xử lý phiếu của ${patientName}`}>
      <Link to={`${urlPaths.pharmacyOrders}?orderId=${id}`}>Xử lý</Link>
    </Button>
  )
}
