import type { StockWarning } from "../services/pharmacy-order-api"

export function formatStockWarning(warning: StockWarning): string {
  const available = warning.available.toLocaleString("vi-VN")
  const need = warning.need.toLocaleString("vi-VN")
  const unit = warning.unit ? ` ${warning.unit}` : ""
  return `${warning.name}: còn ${available}${unit}, cần ${need}${unit}`
}
