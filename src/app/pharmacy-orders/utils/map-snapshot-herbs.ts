import {
  HERB_DECOCTION_ORDER_OPTIONS,
  type HerbDecoctionOrder,
} from "@/app/medical-records/constants/herb-decoction"
import {
  DEFAULT_HERB_USAGE_METHOD,
  isHerbUsageMethod,
} from "@/app/medical-records/constants/herb-usage-method"
import type { Herb } from "@/app/medical-records/interfaces/types"
import type { PharmacyOrderDetail } from "../services/pharmacy-order-api"

const DECOCTION_VALUES = new Set<string>(
  HERB_DECOCTION_ORDER_OPTIONS.map((o) => o.value)
)

type SnapshotPrescription =
  PharmacyOrderDetail["snapshot"]["prescriptions"][number]

function toHerbDecoctionOrder(
  value: string | null | undefined
): HerbDecoctionOrder | undefined {
  if (value == null || value === "") return undefined
  return DECOCTION_VALUES.has(value) ? (value as HerbDecoctionOrder) : undefined
}

export function mapSnapshotHerbs(herbs: SnapshotPrescription["herbs"]): Herb[] {
  return herbs.map((herb) => ({
    name: herb.name,
    weight: herb.weight,
    medicineId: herb.medicineId ?? undefined,
    unit: herb.unit ?? undefined,
    quantity: herb.quantity ?? undefined,
    unitPrice: herb.unitPrice ?? undefined,
    lineTotal: herb.lineTotal ?? undefined,
    decoctionOrder: toHerbDecoctionOrder(herb.decoctionOrder),
    decoctionPrep: herb.decoctionPrep ?? undefined,
    lots: herb.lots?.length ? herb.lots : undefined,
  }))
}

export function snapshotUsageMethod(
  rx: SnapshotPrescription
): typeof DEFAULT_HERB_USAGE_METHOD {
  if (rx.usageMethod && isHerbUsageMethod(rx.usageMethod)) return rx.usageMethod
  return DEFAULT_HERB_USAGE_METHOD
}
