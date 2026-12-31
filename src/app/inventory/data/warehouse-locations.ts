import type { MedicineKind } from "@/app/medicines/data/medicine-kinds"

export const WAREHOUSE_LOCATION_CODES = [
  "MAIN",
  "TEA_CABINET",
  "MED_CABINET",
] as const

export type WarehouseLocationCode = (typeof WAREHOUSE_LOCATION_CODES)[number]

export const WAREHOUSE_LOCATION_LABEL: Record<WarehouseLocationCode, string> = {
  MAIN: "Kho chính tầng 2",
  TEA_CABINET: "Tủ bốc trà tầng 2",
  MED_CABINET: "Tủ thuốc tầng 7",
}

export const CABINET_LOCATION_CODES = ["TEA_CABINET", "MED_CABINET"] as const

export type CabinetLocationCode = (typeof CABINET_LOCATION_CODES)[number]

export const WAREHOUSE_LOCATION_OPTIONS = WAREHOUSE_LOCATION_CODES.map(
  (value) => ({ value, label: WAREHOUSE_LOCATION_LABEL[value] })
)

export const CABINET_LOCATION_OPTIONS = CABINET_LOCATION_CODES.map((value) => ({
  value,
  label: WAREHOUSE_LOCATION_LABEL[value],
}))

export function isCabinetLocation(
  code: WarehouseLocationCode
): code is CabinetLocationCode {
  return code !== "MAIN"
}

/** Tủ 2: vị thuốc + vật tư. Tủ 7: mọi loại. */
export function canTransferToCabinet(
  kind: MedicineKind,
  dest: WarehouseLocationCode
): boolean {
  if (dest === "MED_CABINET") return true
  if (dest === "TEA_CABINET") return kind === "HERB" || kind === "SUPPLY"
  return false
}
