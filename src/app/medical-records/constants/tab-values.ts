export const MEDICAL_RECORD_TABS = {
  CLINICAL: "clinical",
  VISITS: "visits",
  CARE: "care",
  PAYMENTS: "payments",
  MEDICAL_CASE: "medical-case",
  EXAM_SLIP: "exam-slip",
} as const

export type MedicalRecordTab =
  (typeof MEDICAL_RECORD_TABS)[keyof typeof MEDICAL_RECORD_TABS]

/** Hai màn hình con của tab "Dịch vụ & Điều trị". */
export const CARE_VIEWS = {
  SERVICES: "services",
  TREATMENT: "treatment",
} as const

export type CareView = (typeof CARE_VIEWS)[keyof typeof CARE_VIEWS]

/** Tab mở khi URL không có ?tab=. */
export const DEFAULT_MEDICAL_RECORD_TAB: MedicalRecordTab =
  MEDICAL_RECORD_TABS.CLINICAL

export const TAB_QUERY_KEY = "tab"
export const CARE_VIEW_QUERY_KEY = "view"

const TAB_VALUES = Object.values(MEDICAL_RECORD_TABS) as string[]
const CARE_VIEW_VALUES = Object.values(CARE_VIEWS) as string[]

export function parseMedicalRecordTab(value: string | null): MedicalRecordTab {
  return value && TAB_VALUES.includes(value)
    ? (value as MedicalRecordTab)
    : DEFAULT_MEDICAL_RECORD_TAB
}

export function parseCareView(value: string | null): CareView {
  return value && CARE_VIEW_VALUES.includes(value)
    ? (value as CareView)
    : CARE_VIEWS.SERVICES
}
