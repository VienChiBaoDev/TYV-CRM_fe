import type { WidgetSize } from "../widgets/types"

/** Số cột trên lưới 6 cột từ `xl`; chuỗi class viết nguyên văn để Tailwind nhận ra. */
export type BodySpan = 2 | 3 | 4 | 6
export const SPAN_CLASS: Record<BodySpan, string> = {
  6: "xl:col-span-6",
  4: "xl:col-span-4",
  3: "xl:col-span-3",
  2: "xl:col-span-2",
}

/** Độ rộng theo phần ba của hàng: `full` 3, `wide` 2, `narrow` 1 (tỉ lệ 2:1). */
const UNITS: Record<WidgetSize, number> = { full: 3, wide: 2, narrow: 1 }
const BASE_SPAN: Record<WidgetSize, BodySpan> = { full: 6, wide: 4, narrow: 2 }

/**
 * Chia các thân (theo thứ tự) vào hàng 3 phần như lưới tự xếp: thân nào không vừa chỗ còn lại thì xuống hàng mới.
 * Hàng đủ 3 phần giữ tỉ lệ 2:1 (`wide` 4/6 cột, `narrow` 2/6 cột). Hàng còn thừa chỗ thì giãn cho kín hàng:
 * một thân lẻ (`wide` hoặc `narrow` không có bạn cùng hàng) chiếm cả hàng, hai `narrow` chia đôi.
 */
export function bodySpans(sizes: readonly WidgetSize[]): BodySpan[] {
  const rows: number[][] = []
  let used = 0
  sizes.forEach((size, index) => {
    const units = UNITS[size]
    if (rows.length === 0 || used + units > 3) {
      rows.push([])
      used = 0
    }
    rows[rows.length - 1].push(index)
    used += units
  })

  const spans: BodySpan[] = sizes.map((size) => BASE_SPAN[size])
  for (const row of rows) {
    const total = row.reduce((sum, index) => sum + UNITS[sizes[index]], 0)
    if (total >= 3) continue
    // Chỉ còn hai dạng hàng thiếu chỗ: một thân lẻ, hoặc hai `narrow`.
    const span: BodySpan = row.length === 1 ? 6 : 3
    for (const index of row) spans[index] = span
  }
  return spans
}
