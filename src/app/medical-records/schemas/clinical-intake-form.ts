/** Trạng thái form: số lưu dạng chuỗi để gõ dở không bị mất. */
export interface ClinicalFormState {
  reason: string
  onset: string
  onsetType: string
  site: string
  worstSymptom: string
  painScale: number | null
  previousTreatment: string
  bringDocs: "" | "Có" | "Không"
  safety: Record<string, string>
  safetyNote: string
  allergy: string
  noAllergy: boolean
  pregnancyStatus: string
  pregnancyWeek: string
  medications: string
  otherHistory: string
  obstetricHistory: string
  habits: string
  familyHistory: string
  lifeChips: Record<string, string[]>
  nocturia: string
  cycle: string
  systolic: string
  diastolic: string
  pulse: string
  temperature: string
  spo2: string
  weightKg: string
  heightCm: string
  spine: Record<string, string>
  redFlag: boolean
  redFlagNote: string
  goal: string
  timePreference: string[]
  infectionControl: string[]
  /** "" = chưa chọn */
  checkedById: string
  alertAcknowledged: boolean
}

export const emptyClinicalForm: ClinicalFormState = {
  reason: "",
  onset: "",
  onsetType: "",
  site: "",
  worstSymptom: "",
  painScale: null,
  previousTreatment: "",
  bringDocs: "",
  safety: {},
  safetyNote: "",
  allergy: "",
  noAllergy: false,
  pregnancyStatus: "",
  pregnancyWeek: "",
  medications: "",
  otherHistory: "",
  obstetricHistory: "",
  habits: "",
  familyHistory: "",
  lifeChips: {},
  nocturia: "",
  cycle: "",
  systolic: "",
  diastolic: "",
  pulse: "",
  temperature: "",
  spo2: "",
  weightKg: "",
  heightCm: "",
  spine: {},
  redFlag: false,
  redFlagNote: "",
  goal: "",
  timePreference: [],
  infectionControl: [],
  checkedById: "",
  alertAcknowledged: false,
}
