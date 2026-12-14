import { formatDayMonthVi } from "@/lib/date-vi"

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
