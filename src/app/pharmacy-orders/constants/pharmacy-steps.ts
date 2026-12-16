/** Keep in sync with BE `pharmacy-order/util/pharmacy-order.steps.ts` */
export type PharmacyStepCode =
  | "BOC_THUOC"
  | "SAC_THUOC"
  | "CO_CAO"
  | "DONG_LO"
  | "NGHIEN"
  | "LAM_VIEN"
  | "DONG_GOI"
  | "GIAO_KHACH"

export const PHARMACY_STEP_LABEL: Record<PharmacyStepCode, string> = {
  BOC_THUOC: "Bốc thuốc",
  SAC_THUOC: "Sắc thuốc",
  CO_CAO: "Cô cao",
  DONG_LO: "Đóng lọ",
  NGHIEN: "Nghiền vị thuốc",
  LAM_VIEN: "Làm viên",
  DONG_GOI: "Đóng gói",
  GIAO_KHACH: "Giao khách",
}

/** DONE xong · TODO đang làm · LOCKED chưa tới */
export type PharmacyStepState = "DONE" | "TODO" | "LOCKED"

export const PHARMACY_STEP_STATE_LABEL: Record<PharmacyStepState, string> = {
  DONE: "Xong",
  TODO: "Đang làm",
  LOCKED: "Chưa tới",
}
