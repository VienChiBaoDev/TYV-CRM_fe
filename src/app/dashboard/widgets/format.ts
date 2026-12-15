import { format, isValid, parseISO } from "date-fns"
import { vi } from "date-fns/locale"

/** Hiển thị: 26/06 */
const DAY_MONTH_FORMAT = "dd/MM"

/** Hiển thị: 09:30 26/06 */
const TIME_DAY_MONTH_FORMAT = "HH:mm dd/MM"

/** Hiển thị: Thứ sáu, 26/06/2026 */
const WEEKDAY_DATE_FORMAT = "EEEE, dd/MM/yyyy"

/** Hiển thị: Thứ sáu, 26/06/2026 (chữ đầu viết hoa). */
export function formatWeekdayDateVi(date: Date): string {
  if (!isValid(date)) return ""
  const text = format(date, WEEKDAY_DATE_FORMAT, { locale: vi })
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Định dạng một thời điểm ISO 8601 hoặc ngày `yyyy-MM-dd` (đọc theo giờ máy) bằng `pattern`.
 * Chuỗi sai định dạng thì giữ nguyên, `Date` không hợp lệ thì trả "".
 */
function formatIsoLike(input: Date | string, pattern: string): string {
  const date = typeof input === "string" ? parseISO(input) : input
  if (!isValid(date)) return typeof input === "string" ? input : ""
  return format(date, pattern)
}

/** Hiển thị: 26/06 (từ ISO 8601 hoặc `yyyy-MM-dd`). */
export function formatDayMonthVi(input: Date | string): string {
  return formatIsoLike(input, DAY_MONTH_FORMAT)
}

/** Hiển thị: 09:30 26/06 (từ ISO 8601, theo giờ máy). */
export function formatTimeDayMonthVi(input: Date | string): string {
  return formatIsoLike(input, TIME_DAY_MONTH_FORMAT)
}

/** Số có dấu phân cách hàng nghìn kiểu vi-VN; chưa có số thì "—". */
export function showCount(value: number | undefined): string {
  return value !== undefined ? value.toLocaleString("vi-VN") : "—"
}

/** Mô tả chuỗi theo ngày cho `aria-label` của biểu đồ, ví dụ "06/12: 3 lịch hẹn, 07/12: 5 lịch hẹn". */
export function describeDaySeries(
  data: { date: string; count: number }[],
  unit: string
): string {
  return data
    .map((item) => `${formatDayMonthVi(item.date)}: ${item.count} ${unit}`)
    .join(", ")
}
