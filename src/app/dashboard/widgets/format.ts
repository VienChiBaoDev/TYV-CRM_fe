import { format, isValid, parseISO } from "date-fns"

/** Số có dấu phân cách hàng nghìn kiểu vi-VN; chưa có số thì "—". */
export function showCount(value: number | undefined): string {
  return value !== undefined ? value.toLocaleString("vi-VN") : "—"
}

/** `yyyy-MM-dd` hoặc ISO 8601 thành `dd/MM`; chuỗi sai định dạng thì giữ nguyên. */
export function formatDayMonth(date: string): string {
  const parsed = parseISO(date)
  return isValid(parsed) ? format(parsed, "dd/MM") : date
}

/** `yyyy-MM-dd` thành `dd/MM/yyyy`; chuỗi sai định dạng thì giữ nguyên. */
export function formatDate(date: string): string {
  const parsed = parseISO(date)
  return isValid(parsed) ? format(parsed, "dd/MM/yyyy") : date
}

/** ISO 8601 thành `HH:mm dd/MM` theo giờ máy; chuỗi sai định dạng thì giữ nguyên. */
export function formatDateTime(iso: string): string {
  const parsed = parseISO(iso)
  return isValid(parsed) ? format(parsed, "HH:mm dd/MM") : iso
}

/** Mô tả chuỗi theo ngày cho `aria-label` của biểu đồ, ví dụ "06/12: 3 lịch hẹn, 07/12: 5 lịch hẹn". */
export function describeDaySeries(
  data: { date: string; count: number }[],
  unit: string
): string {
  return data
    .map((item) => `${formatDayMonth(item.date)}: ${item.count} ${unit}`)
    .join(", ")
}
