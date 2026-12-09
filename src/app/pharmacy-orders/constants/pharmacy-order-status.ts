export type PharmacyOrderStatus =
  | "REPORTED"
  | "PACKING"
  | "PACKED"
  | "SHIPPED"
  | "CANCELLED"

export const PHARMACY_ORDER_STATUS_LABEL: Record<PharmacyOrderStatus, string> =
  {
    REPORTED: "Đã báo",
    PACKING: "Đang đóng gói",
    PACKED: "Đã đóng gói",
    SHIPPED: "Đã gửi khách",
    CANCELLED: "Đã hủy",
  }

export const PHARMACY_ORDER_NEXT_STATUS: Partial<
  Record<PharmacyOrderStatus, PharmacyOrderStatus>
> = {
  REPORTED: "PACKING",
  PACKING: "PACKED",
  PACKED: "SHIPPED",
}

export const PHARMACY_ORDER_ADVANCE_LABEL: Partial<
  Record<PharmacyOrderStatus, string>
> = {
  PACKING: "Bắt đầu đóng gói",
  PACKED: "Hoàn tất đóng gói",
  SHIPPED: "Xác nhận đã gửi",
}
