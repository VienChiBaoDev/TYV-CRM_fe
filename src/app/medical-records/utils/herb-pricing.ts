import type { Medicine } from "@/app/medicines/types/medicine"
import type { Herb } from "@/app/medical-records/interfaces/types"
import type { HerbDecoctionOrder } from "@/app/medical-records/constants/herb-decoction"

export function formatHerbWeight(quantity: number, unit: string): string {
  return `${quantity} ${unit}`
}

interface BuildHerbOptions {
  decoctionOrder: HerbDecoctionOrder
  decoctionPrep?: string
}

export function buildHerbFromMedicine(
  medicine: Medicine,
  quantity: number,
  options: BuildHerbOptions
): Herb {
  const lineTotal = medicine.unitPrice * quantity

  return {
    medicineId: medicine.id,
    name: medicine.name,
    unit: medicine.unit,
    quantity,
    unitPrice: medicine.unitPrice,
    lineTotal,
    weight: formatHerbWeight(quantity, medicine.unit),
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

export function normalizeDoseCount(doseCount: number | undefined): number {
  if (doseCount == null || !Number.isFinite(doseCount) || doseCount < 1) return 1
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
