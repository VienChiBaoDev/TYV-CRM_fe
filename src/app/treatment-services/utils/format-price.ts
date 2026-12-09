export function formatPrice(value: number): string {
  return value.toLocaleString("vi-VN")
}

/** Chuỗi nhập tiền VND (bỏ dấu chấm/ký tự) → số nguyên */
export function parsePriceInput(raw: string): number {
  const digits = raw.replace(/\D/g, "")
  if (digits === "") return 0
  const parsed = Number(digits)
  return Number.isFinite(parsed) ? parsed : 0
}

/** Hiển thị trong ô tiền khi không focus; 0 → rỗng */
export function formatPriceInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return ""
  return formatPrice(value)
}
