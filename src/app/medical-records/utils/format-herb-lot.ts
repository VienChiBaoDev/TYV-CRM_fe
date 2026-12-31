import type { HerbLot } from "@/app/medical-records/interfaces/types"
import { formatIsoDateToVi } from "@/lib/date-vi"

/** Số lô, số còn, hạn dùng — cùng câu chữ với ô chọn lô lúc kê. */
export function formatHerbLot(lot: HerbLot): string {
  const qty = lot.remainingQuantity.toLocaleString("vi-VN")
  const unit = lot.unit ? ` ${lot.unit}` : ""
  const expiry = lot.expiresAt ? formatIsoDateToVi(lot.expiresAt) : "không HSD"
  const place = lot.locationName ? ` · ${lot.locationName}` : ""
  return `${lot.lotNumber} · còn ${qty}${unit} · HSD ${expiry}${place}`
}
