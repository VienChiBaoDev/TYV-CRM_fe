/**
 * Tông màu của nhãn không phải trạng thái lịch hẹn hay phiếu thuốc (tái khám, lý do hỏi thăm, nhãn so sánh kỳ).
 * Trạng thái lịch hẹn và phiếu thuốc dùng `AppointmentStatusBadge` / `PharmacyOrderStatusBadge` của app, không qua đây.
 */
export type BadgeTone = "neutral" | "info" | "gold" | "success" | "warn"

/** Class Tailwind của từng tông, cùng kiểu `bg-*-50 text-*-800 border-*-200` với các badge trạng thái ở nơi khác trong app. */
export const BADGE_TONE_CLASS: Record<BadgeTone, string> = {
  neutral: "border-slate-200 bg-slate-100 text-slate-600",
  info: "border-sky-200 bg-sky-50 text-sky-800",
  gold: "border-amber-200 bg-amber-50 text-amber-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warn: "border-orange-200 bg-orange-50 text-orange-900",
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
