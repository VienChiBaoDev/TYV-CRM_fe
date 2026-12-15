export type PharmacyOrderStatus =
  | "REPORTED"
  | "PACKING"
  | "PACKED"
  | "SHIPPED"
  | "CANCELLED"

/** Trạng thái phiếu do BE tự suy từ tiến độ các bước; PACKED chỉ còn ở dữ liệu cũ */
export const PHARMACY_ORDER_STATUS_LABEL: Record<PharmacyOrderStatus, string> =
  {
    REPORTED: "Đã báo",
    PACKING: "Đang xử lý",
    PACKED: "Đã đóng gói",
    SHIPPED: "Đã giao khách",
    CANCELLED: "Đã hủy",
  }
