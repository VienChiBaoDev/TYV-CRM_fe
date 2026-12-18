import type { MedicineStockAvailability } from "@/app/inventory/services/inventory-api"
import type {
  Herb,
  VisitPrescription,
} from "@/app/medical-records/interfaces/types"
import {
  normalizeDoseCount,
  toCatalogQuantity,
} from "@/app/medical-records/utils/herb-pricing"

export type HerbStockBlockReason = "EXPIRED" | "INSUFFICIENT" | "OUT_OF_STOCK"

function formatQty(value: number): string {
  return value.toLocaleString("vi-VN")
}

/** Tổng SL (đơn vị danh mục) của một mặt hàng trên các bài. */
export function catalogNeedForMedicine(
  prescriptions: Pick<VisitPrescription, "doseCount" | "herbs">[],
  medicineId: string,
  catalogUnit: string
): number {
  let need = 0
  for (const rx of prescriptions) {
    const doses = normalizeDoseCount(rx.doseCount)
    for (const herb of rx.herbs) {
      if (herb.medicineId !== medicineId || herb.quantity == null) continue
      need += toCatalogQuantity(herb.quantity, herb.unit, catalogUnit) * doses
    }
  }
  return Math.round(need * 1000) / 1000
}
/** Phân loại tình trạng tồn kho của một vị. */
export function classifyHerbStock(
  need: number,
  stock: Pick<MedicineStockAvailability, "available" | "expiredRemaining">
): HerbStockBlockReason | null {
  if (need <= 0) return null
  if (stock.available >= need) return null
  if (stock.available <= 0 && stock.expiredRemaining > 0) return "EXPIRED"
  if (stock.available <= 0) return "OUT_OF_STOCK"
  return "INSUFFICIENT"
}

/** Tạo tin nhắn cảnh báo khi không thể thêm vị vì tồn kho không đủ. */
export function herbStockBlockMessage(params: {
  name: string
  unit: string
  need: number
  available: number
  reason: HerbStockBlockReason
}): string {
  const unit = params.unit ? ` ${params.unit}` : ""
  switch (params.reason) {
    case "EXPIRED":
      return `Không thêm được ${params.name} — các lô trong kho đã hết hạn dùng.`
    case "OUT_OF_STOCK":
      return `Không thêm được ${params.name} — hết hàng tại cơ sở này.`
    case "INSUFFICIENT":
      return `Không thêm được ${params.name} — không đủ số lượng (còn ${formatQty(params.available)}${unit}, cần ${formatQty(params.need)}${unit}).`
  }
}

/** Tạo tin nhắn cảnh báo khi không thể thêm vị vì tồn kho không đủ. */
export function blockMessageForHerb(params: {
  name: string
  medicineId: string
  prescriptions: Pick<VisitPrescription, "doseCount" | "herbs">[]
  stock: MedicineStockAvailability | undefined
}): string | null {
  if (!params.stock) {
    return `Không thêm được ${params.name} — hết hàng tại cơ sở này.`
  }
  const need = catalogNeedForMedicine(
    params.prescriptions,
    params.medicineId,
    params.stock.unit
  )
  const reason = classifyHerbStock(need, params.stock)
  if (!reason) return null
  return herbStockBlockMessage({
    name: params.name,
    unit: params.stock.unit,
    need,
    available: params.stock.available,
    reason,
  })
}

/** Tạo tin nhắn cảnh báo khi không thể thêm vị vì tồn kho không đủ. */
export function blockMessagesForHerbs(
  herbs: Herb[],
  prescriptions: Pick<VisitPrescription, "doseCount" | "herbs">[],
  stockById: Map<string, MedicineStockAvailability>
): string[] {
  const seen = new Set<string>()
  const messages: string[] = []
  for (const herb of herbs) {
    if (!herb.medicineId || seen.has(herb.medicineId)) continue
    seen.add(herb.medicineId)
    const message = blockMessageForHerb({
      name: herb.name,
      medicineId: herb.medicineId,
      prescriptions,
      stock: stockById.get(herb.medicineId),
    })
    if (message) messages.push(message)
  }
  return messages
}
