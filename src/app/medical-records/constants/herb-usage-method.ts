export const HERB_USAGE_METHOD_OPTIONS = [
  { value: "THANG", label: "Thang" },
  { value: "SAC_SAN", label: "Sắc sàn" },
  { value: "CO_CAO", label: "Cô cao" },
  { value: "LAN_HOAN", label: "Lăn hoàn" },
] as const

export type HerbUsageMethod =
  (typeof HERB_USAGE_METHOD_OPTIONS)[number]["value"]

export const DEFAULT_HERB_USAGE_METHOD: HerbUsageMethod = "THANG"

const USAGE_METHOD_LABEL_BY_VALUE = Object.fromEntries(
  HERB_USAGE_METHOD_OPTIONS.map((o) => [o.value, o.label])
) as Record<HerbUsageMethod, string>

export function getHerbUsageMethodLabel(
  method: HerbUsageMethod | undefined
): string {
  if (!method) return USAGE_METHOD_LABEL_BY_VALUE.THANG
  return USAGE_METHOD_LABEL_BY_VALUE[method] ?? USAGE_METHOD_LABEL_BY_VALUE.THANG
}

export function isHerbUsageMethod(value: string): value is HerbUsageMethod {
  return HERB_USAGE_METHOD_OPTIONS.some((o) => o.value === value)
}