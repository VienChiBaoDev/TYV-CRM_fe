import type { AppointmentStatus } from "@/app/appointments/services/appointmentService"
import type { PharmacyOrderStatus } from "@/app/pharmacy-orders/constants/pharmacy-order-status"

/** Tông màu của nhãn trạng thái, bảng màu ở spec dashboard mục 5.4. */
export type BadgeTone =
  | "neutral"
  | "info"
  | "gold"
  | "success"
  | "warn"
  | "danger"

/** Màu nền và chữ của từng tông (hex cố định theo spec, không đổi theo theme). */
export const BADGE_TONE_COLORS: Record<
  BadgeTone,
  { background: string; color: string }
> = {
  neutral: { background: "#f1eded", color: "#5b4a4d" },
  info: { background: "#e8eefc", color: "#1e40af" },
  gold: { background: "#f8e3a3", color: "#5c4200" },
  success: { background: "#e3f4e8", color: "#166534" },
  warn: { background: "#fdebe1", color: "#9a3412" },
  danger: { background: "#fbe7e7", color: "#991b1b" },
}

/** Tông màu nhãn trạng thái lịch hẹn. Nhãn chữ lấy từ `APPOINTMENT_STATUS_LABELS`. */
export const APPOINTMENT_STATUS_TONE: Record<AppointmentStatus, BadgeTone> = {
  BOOKED: "neutral",
  CONFIRMED: "info",
  CHECKED_IN: "gold",
  DONE: "success",
  NO_SHOW: "warn",
  CANCELLED: "danger",
}

/** Tông màu nhãn trạng thái phiếu thuốc. Nhãn chữ lấy từ `PHARMACY_ORDER_STATUS_LABEL`. */
export const PHARMACY_STATUS_TONE: Record<PharmacyOrderStatus, BadgeTone> = {
  REPORTED: "info",
  PACKING: "gold",
  PACKED: "success",
  SHIPPED: "neutral",
  CANCELLED: "danger",
}

/** Tông màu của hạn tái khám: quá hạn là `warn`, tới hạn hôm nay là `gold`, còn hạn là `neutral`. */
export function followUpTone(overdueDays: number): BadgeTone {
  if (overdueDays > 0) return "warn"
  if (overdueDays === 0) return "gold"
  return "neutral"
}

/** Nhãn hạn tái khám: "Quá hạn n ngày", "Tới hạn hôm nay" hoặc "Còn n ngày". */
export function followUpLabel(overdueDays: number): string {
  if (overdueDays > 0) return `Quá hạn ${overdueDays} ngày`
  if (overdueDays === 0) return "Tới hạn hôm nay"
  return `Còn ${-overdueDays} ngày`
}
