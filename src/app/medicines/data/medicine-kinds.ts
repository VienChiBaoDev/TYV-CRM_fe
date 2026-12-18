export type MedicineKind = "HERB" | "MATERIAL" | "PRODUCT" | "SUPPLY"

/** Phân loại trong kho dược — khớp enum MedicineKind ở BE */
export const MEDICINE_KIND_LABEL: Record<MedicineKind, string> = {
  HERB: "Vị thuốc",
  MATERIAL: "Nguyên liệu",
  PRODUCT: "Thành phẩm",
  SUPPLY: "Vật tư tiêu hao",
}

export const MEDICINE_KIND_OPTIONS = Object.entries(MEDICINE_KIND_LABEL).map(
  ([value, label]) => ({ value: value as MedicineKind, label })
)
