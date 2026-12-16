import type { HerbDecoctionOrder } from "@/app/medical-records/constants/herb-decoction"
import type { Herb } from "@/app/medical-records/interfaces/types"
import type { Medicine } from "@/app/medicines/types/medicine"

export function formatHerbWeight(quantity: number, unit: string): string {
  return `${quantity} ${unit}`
}

// Số gram của mỗi đơn vị khối lượng: kê đơn đổi qua lại giữa các đơn vị này
const GRAMS_PER_UNIT: Record<string, number> = { g: 1, kg: 1000 }

/** Làm tròn số tiền theo đơn vị đồng */
const roundMoney = (value: number) => Math.round(value * 100) / 100

/** Đơn vị bác sĩ chọn được khi kê: g/kg với vị tính theo khối lượng, còn lại giữ đơn vị danh mục. */
export function getPrescribableUnits(medicineUnit: string): string[] {
  return medicineUnit in GRAMS_PER_UNIT
    ? Object.keys(GRAMS_PER_UNIT)
    : [medicineUnit]
}

/** Mặc định kê theo gram (thói quen kê đơn) nếu vị tính theo khối lượng. */
export function getDefaultPrescribeUnit(medicineUnit: string): string {
  return medicineUnit in GRAMS_PER_UNIT ? "g" : medicineUnit
}

/** Tỉ lệ đổi từ đơn vị danh mục sang đơn vị kê (vd kg -> g = 1/1000); null nếu không đổi được. */
function getUnitRatio(fromUnit: string, toUnit: string): number | null {
  if (fromUnit === toUnit) return 1
  const from = GRAMS_PER_UNIT[fromUnit]
  const to = GRAMS_PER_UNIT[toUnit]
  return from && to ? to / from : null
}

interface BuildHerbOptions {
  decoctionOrder: HerbDecoctionOrder
  decoctionPrep?: string
  /** Đơn vị kê; bỏ trống hoặc không đổi được thì dùng đơn vị danh mục */
  unit?: string
}

export function buildHerbFromMedicine(
  medicine: Medicine,
  quantity: number,
  options: BuildHerbOptions
): Herb {
  const requestedRatio = options.unit
    ? getUnitRatio(medicine.unit, options.unit)
    : null
  const unit = requestedRatio != null ? options.unit! : medicine.unit
  const ratio = requestedRatio ?? 1
  // Thành tiền tính từ giá danh mục để không cộng dồn sai số làm tròn đơn giá
  const lineTotal = roundMoney(medicine.unitPrice * quantity * ratio)

  return {
    medicineId: medicine.id,
    name: medicine.name,
    unit,
    quantity,
    unitPrice: roundMoney(medicine.unitPrice * ratio),
    lineTotal,
    weight: formatHerbWeight(quantity, unit),
    decoctionOrder: options.decoctionOrder,
    ...(options.decoctionPrep?.trim()
      ? { decoctionPrep: options.decoctionPrep.trim() }
      : {}),
  }
}

export function getHerbLineTotal(herb: Herb): number | null {
  if (herb.lineTotal != null) return herb.lineTotal
  if (herb.quantity != null && herb.unitPrice != null) {
    return herb.quantity * herb.unitPrice
  }
  return null
}

export function getPrescriptionHerbsTotal(herbs: Herb[]): number {
  return herbs.reduce((sum, herb) => sum + (getHerbLineTotal(herb) ?? 0), 0)
}

/** Tổng số lượng các vị × số thang: g/kg gộp về gram, đơn vị khác cộng riêng (vd "250 g + 2 túi"). */
export function getHerbsQuantityLabel(herbs: Herb[], doseCount = 1): string {
  const totals = new Map<string, number>()
  for (const { quantity, unit } of herbs) {
    if (quantity == null || !unit) continue
    const grams = GRAMS_PER_UNIT[unit]
    const totalUnit = grams ? "g" : unit
    totals.set(
      totalUnit,
      (totals.get(totalUnit) ?? 0) + quantity * (grams ?? 1) * doseCount
    )
  }
  return (
    [...totals]
      .map(([unit, total]) =>
        formatHerbWeight(Math.round(total * 1000) / 1000, unit)
      )
      .join(" + ") || "—"
  )
}

export function normalizeDoseCount(doseCount: number | undefined): number {
  if (doseCount == null || !Number.isFinite(doseCount) || doseCount < 1)
    return 1
  return Math.floor(doseCount)
}

export function normalizePreparationFee(
  preparationFee: number | undefined
): number {
  if (
    preparationFee == null ||
    !Number.isFinite(preparationFee) ||
    preparationFee < 0
  ) {
    return 0
  }
  return preparationFee
}

export interface PrescriptionPricingInput {
  doseCount?: number
  preparationFee?: number
}

export function getPrescriptionGrandTotal(
  herbs: Herb[],
  pricing: PrescriptionPricingInput = {}
): number {
  const herbsTotal =
    getPrescriptionHerbsTotal(herbs) * normalizeDoseCount(pricing.doseCount)
  return herbsTotal + normalizePreparationFee(pricing.preparationFee)
}

export function hasPricedHerbs(herbs: Herb[]): boolean {
  return herbs.some((herb) => getHerbLineTotal(herb) != null)
}
