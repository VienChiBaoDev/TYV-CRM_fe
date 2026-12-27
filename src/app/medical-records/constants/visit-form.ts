import { DEFAULT_HERB_USAGE_METHOD } from "@/app/medical-records/constants/herb-usage-method"
import type {
  TreatmentStatus,
  Visit,
  VisitFollowUpPlan,
  VisitPrescription,
} from "@/app/medical-records/interfaces/types"

export const VISIT_STATUSES = [
  "Khám đầu",
  "Tái khám",
  "Online",
  "Cần TD",
  "Kế hoạch",
] as const satisfies readonly Visit["status"][]

export const REMINDER_DAYS_OPTIONS = [3, 5, 7, 10, 14] as const

export const TREATMENT_STATUS_OPTIONS = [
  "Đang điều trị",
  "Cần theo dõi",
  "Kết thúc đợt",
] as const satisfies readonly TreatmentStatus[]

export type VisitFormMode = "add" | "edit"

export function getDefaultFollowUpPlan(): VisitFollowUpPlan {
  return {
    followUpDate: "",
    reminderDaysBefore: 3,
    treatmentStatus: "Đang điều trị",
  }
}

export function computeAssessmentDateIso(
  followUpDateIso: string,
  reminderDaysBefore: number
): string | null {
  if (!followUpDateIso) return null

  const [year, month, day] = followUpDateIso.split("-").map(Number)
  if (!year || !month || !day) return null

  const followUp = new Date(Date.UTC(year, month - 1, day))
  if (Number.isNaN(followUp.getTime())) return null

  followUp.setUTCDate(followUp.getUTCDate() - reminderDaysBefore)

  const y = followUp.getUTCFullYear()
  const m = String(followUp.getUTCMonth() + 1).padStart(2, "0")
  const d = String(followUp.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export { formatIsoDateToVi } from "@/lib/date-vi"

export function emptyVisitPrescription(): VisitPrescription {
  return {
    formula: "",
    dosage: "",
    herbs: [],
    doseCount: 1,
    usageMethod: DEFAULT_HERB_USAGE_METHOD,
    preparationFee: 0,
  }
}

export function clonePrescriptions(
  source: VisitPrescription[]
): VisitPrescription[] {
  return source.map((rx) => ({
    formula: rx.formula,
    dosage: rx.dosage,
    doseCount: rx.doseCount ?? 1,
    usageMethod: rx.usageMethod ?? DEFAULT_HERB_USAGE_METHOD,
    preparationFee: rx.preparationFee ?? 0,
    herbs: rx.herbs.map((herb) => ({ ...herb })),
  }))
}

export function getDefaultVisitForm(): Partial<Visit> {
  return {
    title: "Tái khám định kỳ",
    date: new Date().toLocaleDateString("vi-VN"),
    doctor: "",
    mode: "Trực tiếp",
    location: "Hàng Bông",
    bloodPressure: "120/80",
    pulse: "75",
    status: "Tái khám",
    symptoms: "",
    pulseDiagnosis: { ta: "", huu: "", bung: "" },
    prescriptions: [
      {
        formula: "TIỂU SÀI HỒ GIA GIẢM",
        dosage: "7 THÁNG x 14 TÚI 150ML",
        doseCount: 1,
        usageMethod: DEFAULT_HERB_USAGE_METHOD,
        preparationFee: 0,
        herbs: [],
      },
    ],
    clinicalImages: [],
    labResults: "",
    followUpPlan: getDefaultFollowUpPlan(),
  }
}

/** Lần khám mới nhất trên timeline (visitNumber cao nhất — BE trả về asc). */
export function findVisitToPrefillFrom(visits: Visit[]): Visit | null {
  return visits.at(-1) ?? null
}

/** Lần khám ngay trước `current` (visitNumber lớn nhất nhỏ hơn nó). */
export function findPreviousVisit(
  visits: Visit[],
  current: Visit
): Visit | null {
  return visits.reduce<Visit | null>(
    (best, visit) =>
      visit.visitNumber < current.visitNumber &&
      (!best || visit.visitNumber > best.visitNumber)
        ? visit
        : best,
    null
  )
}

/** Nội dung khám chép sang lần khám khác: triệu chứng, mạch chẩn, đơn thuốc, cận lâm sàng. */
export function copyExamFromVisit(source: Visit): Partial<Visit> {
  return {
    symptoms: source.symptoms,
    pulseDiagnosis: { ...source.pulseDiagnosis },
    prescriptions:
      source.prescriptions.length > 0
        ? clonePrescriptions(source.prescriptions)
        : [emptyVisitPrescription()],
    labResults: source.labResults ?? "",
  }
}

export function buildVisitFormFromPrevious(source: Visit): Partial<Visit> {
  const defaults = getDefaultVisitForm()
  return {
    ...defaults,
    doctor: source.doctor,
    mode: source.mode,
    location: source.location,
    bloodPressure: source.bloodPressure,
    pulse: source.pulse,
    ...copyExamFromVisit(source),
    followUpPlan: {
      ...getDefaultFollowUpPlan(),
      reminderDaysBefore: source.followUpPlan?.reminderDaysBefore ?? 3,
      treatmentStatus: source.followUpPlan?.treatmentStatus ?? "Đang điều trị",
    },
  }
}

/** Sinh hiệu trên form lần khám (HA dạng "sys/dia", mạch dạng chuỗi). */
export interface IntakeVitalsSource {
  systolic: number | null
  diastolic: number | null
  pulse: number | null
}

/** Phiếu lâm sàng mới nhất: chỉ field có dữ liệu mới ghi đè (HA cần đủ tâm thu + tâm trương). */
export function vitalsPatchFromIntake(
  intake: IntakeVitalsSource | null | undefined
): Pick<Partial<Visit>, "bloodPressure" | "pulse"> {
  if (!intake) return {}
  const patch: Pick<Partial<Visit>, "bloodPressure" | "pulse"> = {}
  if (intake.systolic !== null && intake.diastolic !== null) {
    patch.bloodPressure = `${intake.systolic}/${intake.diastolic}`
  }
  if (intake.pulse !== null) {
    patch.pulse = String(intake.pulse)
  }
  return patch
}
