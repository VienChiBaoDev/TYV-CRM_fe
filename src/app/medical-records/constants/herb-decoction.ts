export const HERB_DECOCTION_ORDER_OPTIONS = [
  { value: "Sắc trước", label: "Sắc trước" },
  { value: "Sắc thường", label: "Sắc thường" },
  { value: "Sắc sau", label: "Sắc sau" },
] as const

export type HerbDecoctionOrder =
  (typeof HERB_DECOCTION_ORDER_OPTIONS)[number]["value"]

export const DEFAULT_HERB_DECOCTION_ORDER: HerbDecoctionOrder = "Sắc thường"
