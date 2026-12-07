import {
  ALERT_THRESHOLDS,
  SAFETY_QUESTIONS,
} from "@/app/medical-records/constants/clinical-intake"
import type {
  VisitIntake,
  VisitIntakePayload,
} from "@/app/medical-records/services/visit-intake-api"

export type AlertLevel = "danger" | "warn" | "info"

export interface ClinicalAlert {
  level: AlertLevel
  text: string
}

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

const text = (value: string | null | undefined) => value ?? ""
const num = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : String(value)

export function intakeToForm(intake: VisitIntake | null): ClinicalFormState {
  if (!intake) return emptyClinicalForm
  const lifeChips: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(intake.life)) {
    if (Array.isArray(value)) lifeChips[key] = value
  }
  const nocturia = intake.life.nocturia
  const cycle = intake.life.cycle
  return {
    reason: text(intake.reason),
    onset: text(intake.onset),
    onsetType: text(intake.onsetType),
    site: text(intake.site),
    worstSymptom: text(intake.worstSymptom),
    painScale: intake.painScale,
    previousTreatment: text(intake.previousTreatment),
    bringDocs:
      intake.bringDocs === null ? "" : intake.bringDocs ? "Có" : "Không",
    safety: intake.safety,
    safetyNote: text(intake.safetyNote),
    allergy: text(intake.allergy),
    noAllergy: intake.noAllergy,
    pregnancyStatus: text(intake.pregnancyStatus),
    pregnancyWeek: text(intake.pregnancyWeek),
    medications: text(intake.medications),
    otherHistory: text(intake.otherHistory),
    obstetricHistory: text(intake.obstetricHistory),
    habits: text(intake.habits),
    familyHistory: text(intake.familyHistory),
    lifeChips,
    nocturia: typeof nocturia === "string" ? nocturia : "",
    cycle: typeof cycle === "string" ? cycle : "",
    systolic: num(intake.systolic),
    diastolic: num(intake.diastolic),
    pulse: num(intake.pulse),
    temperature: num(intake.temperature),
    spo2: num(intake.spo2),
    weightKg: num(intake.weightKg),
    heightCm: num(intake.heightCm),
    spine: intake.spine,
    redFlag: intake.redFlag,
    redFlagNote: text(intake.redFlagNote),
    goal: text(intake.goal),
    timePreference: intake.timePreference,
    infectionControl: intake.infectionControl,
    checkedById: text(intake.checkedById),
    alertAcknowledged: intake.alertAcknowledged,
  }
}

const toNumber = (value: string): number | null => {
  const parsed = Number(value.replace(",", "."))
  return value.trim() && Number.isFinite(parsed) ? parsed : null
}

export function formToPayload(form: ClinicalFormState): VisitIntakePayload {
  const life: Record<string, string[] | string> = { ...form.lifeChips }
  if (form.nocturia.trim()) life.nocturia = form.nocturia.trim()
  if (form.cycle.trim()) life.cycle = form.cycle.trim()
  return {
    reason: form.reason.trim() || null,
    onset: form.onset.trim() || null,
    onsetType: form.onsetType || null,
    site: form.site.trim() || null,
    worstSymptom: form.worstSymptom.trim() || null,
    painScale: form.painScale,
    previousTreatment: form.previousTreatment.trim() || null,
    bringDocs: form.bringDocs === "" ? null : form.bringDocs === "Có",
    safety: form.safety,
    safetyNote: form.safetyNote.trim() || null,
    allergy: form.allergy.trim() || null,
    noAllergy: form.noAllergy,
    pregnancyStatus: form.pregnancyStatus || null,
    pregnancyWeek: form.pregnancyWeek.trim() || null,
    medications: form.medications.trim() || null,
    otherHistory: form.otherHistory.trim() || null,
    obstetricHistory: form.obstetricHistory.trim() || null,
    habits: form.habits.trim() || null,
    familyHistory: form.familyHistory.trim() || null,
    life,
    systolic: toNumber(form.systolic),
    diastolic: toNumber(form.diastolic),
    pulse: toNumber(form.pulse),
    temperature: toNumber(form.temperature),
    spo2: toNumber(form.spo2),
    weightKg: toNumber(form.weightKg),
    heightCm: toNumber(form.heightCm),
    spine: form.spine,
    redFlag: form.redFlag,
    redFlagNote: form.redFlag ? form.redFlagNote.trim() || null : null,
    goal: form.goal.trim() || null,
    timePreference: form.timePreference,
    infectionControl: form.infectionControl,
    checkedById: form.checkedById || null,
    alertAcknowledged: form.alertAcknowledged,
  }
}

/** BMI làm tròn 1 chữ số, null nếu thiếu cân nặng hoặc chiều cao. */
export function computeBmi(weightKg: string, heightCm: string): number | null {
  const weight = toNumber(weightKg)
  const height = toNumber(heightCm)
  if (!weight || !height) return null
  const meters = height / 100
  return Math.round((weight / (meters * meters)) * 10) / 10
}

const LEVEL_ORDER: Record<AlertLevel, number> = { danger: 0, warn: 1, info: 2 }

/** Cảnh báo tự động từ sinh hiệu, thang đau, tiền sử an toàn, thai kỳ, dị ứng. */
export function buildClinicalAlerts(
  form: ClinicalFormState,
  patient: { age: number }
): ClinicalAlert[] {
  const t = ALERT_THRESHOLDS
  const alerts: ClinicalAlert[] = []
  const add = (level: AlertLevel, message: string) =>
    alerts.push({ level, text: message })

  const sys = toNumber(form.systolic)
  const dia = toNumber(form.diastolic)
  const pulse = toNumber(form.pulse)
  const temp = toNumber(form.temperature)
  const spo2 = toNumber(form.spo2)
  const cobb = toNumber(form.spine.cobb ?? "")

  if ((sys ?? 0) >= t.sysCrit || (dia ?? 0) >= t.diaCrit) {
    add(
      "danger",
      `Huyết áp rất cao ${sys ?? "?"}/${dia ?? "?"} mmHg: báo bác sĩ ngay, chưa làm thủ thuật`
    )
  } else if ((sys ?? 0) >= t.sysHigh || (dia ?? 0) >= t.diaHigh) {
    add("warn", `Huyết áp cao ${sys ?? "?"}/${dia ?? "?"} mmHg`)
  }
  if (sys !== null && sys < t.sysLow) {
    add("warn", `Huyết áp thấp ${sys} mmHg: nguy cơ vựng châm`)
  }
  if (pulse !== null && pulse > t.pulseHigh) {
    add("warn", `Mạch nhanh ${pulse} lần/phút`)
  }
  if (pulse !== null && pulse < t.pulseLow) {
    add("warn", `Mạch chậm ${pulse} lần/phút`)
  }
  if (temp !== null && temp >= t.tempHigh) add("warn", `Sốt ${temp}°C`)
  if (spo2 !== null && spo2 < t.spo2Crit) {
    add("danger", `SpO2 ${spo2}%: báo bác sĩ ngay`)
  } else if (spo2 !== null && spo2 < t.spo2Low) {
    add("warn", `SpO2 thấp ${spo2}%`)
  }
  if (form.painScale !== null && form.painScale >= t.painHigh) {
    add("warn", `Đau nặng ${form.painScale}/10`)
  }
  if (cobb !== null && cobb >= t.cobbHigh) {
    add(
      "warn",
      `Góc vẹo ước tính ${cobb}°: cân nhắc chỉ định chẩn đoán hình ảnh`
    )
  }

  if (
    form.pregnancyStatus === "Đang mang thai" ||
    form.pregnancyStatus === "Nghi ngờ có thai"
  ) {
    add(
      "danger",
      `${form.pregnancyStatus}${form.pregnancyWeek ? ` (${form.pregnancyWeek} tuần)` : ""}: bác sĩ xác nhận huyệt/thuốc chống chỉ định trong thai kỳ`
    )
  }
  if (form.pregnancyStatus === "Đang cho con bú") {
    add("info", "Đang cho con bú: lưu ý khi kê thuốc")
  }

  if (form.allergy.trim()) add("danger", `Dị ứng: ${form.allergy.trim()}`)
  else if (!form.noAllergy) add("info", "Chưa xác nhận tình trạng dị ứng")

  for (const question of SAFETY_QUESTIONS) {
    if (form.safety[question.key] === "Có" && question.warning) {
      add(question.warning.level, question.warning.text)
    }
  }
  const unknown = SAFETY_QUESTIONS.filter(
    (question) => form.safety[question.key] === "Không rõ"
  ).map((question) => question.label.split(",")[0])
  if (unknown.length > 0) {
    add("info", `Người bệnh chưa rõ: ${unknown.join("; ")}`)
  }

  if (form.redFlag) {
    add(
      "danger",
      `Cờ đỏ: ${form.redFlagNote.trim() || "chưa ghi rõ"}, báo bác sĩ ngay`
    )
  }
  if (patient.age >= t.elderlyAge) {
    add("info", `Người cao tuổi (${patient.age} tuổi)`)
  }
  if (!form.systolic || !form.diastolic || !form.pulse) {
    add("info", "Chưa đủ sinh hiệu (huyết áp, mạch)")
  }

  return alerts.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level])
}

/** Chỉ giữ chữ số (và dấu chấm nếu cho phép số thập phân). */
export function sanitizeNumber(value: string, decimal = false): string {
  const cleaned = value.replace(decimal ? /[^\d.,]/g : /\D/g, "")
  return decimal ? cleaned.replace(",", ".") : cleaned
}
