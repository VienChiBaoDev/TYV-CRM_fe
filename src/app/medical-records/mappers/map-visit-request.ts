import { DEFAULT_HERB_USAGE_METHOD } from "@/app/medical-records/constants/herb-usage-method"
import type {
  Herb,
  TreatmentStatus,
  Visit,
  VisitFollowUpPlan,
  VisitIndication,
  VisitPrescription,
} from "@/app/medical-records/interfaces/types"
import type { MedicalVisitApiResponse } from "@/app/medical-records/mappers/map-patient-response"
import { normalizePreparationFee } from "@/app/medical-records/utils/herb-pricing"
import axios from "axios"

export interface CreateMedicalVisitApiPayload {
  visit: VisitBodyApiPayload
  followUpPlan?: FollowUpPlanApiPayload
}

export interface UpdateMedicalVisitApiPayload {
  visit?: VisitBodyApiPayload
  followUpPlan?: FollowUpPlanApiPayload | null
}

interface VisitBodyApiPayload {
  title: string
  visitDate: string
  doctorName: string
  mode: MedicalVisitApiResponse["mode"]
  location: string
  status: MedicalVisitApiResponse["status"]
  bloodPressure?: string
  pulse?: string
  symptoms?: string
  pulseDiagnosis?: {
    ta?: string
    huu?: string
    bung?: string
  }
  labResults?: string
  prescriptions?: VisitPrescriptionApiPayload[]
  /** Chỉ các dòng chờ chốt; BE thay toàn bộ dòng chờ, giữ dòng đã chốt/không chốt */
  indications?: VisitIndicationApiPayload[]
}

interface VisitIndicationApiPayload {
  catalogServiceId: string
  acupoints?: string
  minutes?: number
  sessionCount: number
  note?: string
}

interface VisitPrescriptionApiPayload {
  formula?: string
  dosage?: string
  doseCount?: number
  usageMethod?: string
  preparationFee?: number
  herbs?: VisitHerbApiPayload[]
}

interface VisitHerbApiPayload {
  name: string
  weight: string
  medicineId?: string
  unit?: string
  quantity?: number
  unitPrice?: number
  lineTotal?: number
  decoctionOrder?: string
  decoctionPrep?: string
  lotId?: string
  secondLotId?: string
}

interface FollowUpPlanApiPayload {
  followUpDate: string
  reminderDaysBefore: number
  treatmentStatus: "IN_TREATMENT" | "EXAMINING" | "COMPLETED"
}

const VISIT_MODE_TO_API: Record<
  Visit["mode"],
  MedicalVisitApiResponse["mode"]
> = {
  Online: "ONLINE",
  "Trực tiếp": "IN_PERSON",
}

const VISIT_STATUS_TO_API: Record<
  Visit["status"],
  MedicalVisitApiResponse["status"]
> = {
  "Khám đầu": "INITIAL_EXAM",
  "Tái khám": "FOLLOW_UP",
  Online: "ONLINE",
  "Cần TD": "NEED_ADJUSTMENT",
  "Kế hoạch": "PLANNED",
}

const TREATMENT_STATUS_TO_API: Record<
  TreatmentStatus,
  FollowUpPlanApiPayload["treatmentStatus"]
> = {
  "Đang điều trị": "IN_TREATMENT",
  "Cần theo dõi": "EXAMINING",
  "Kết thúc đợt": "COMPLETED",
}

export function parseViDateToIso(dateVi: string): string {
  const trimmed = dateVi.trim()
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) return trimmed

  const viMatch = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(trimmed)
  if (!viMatch) {
    throw new Error("Ngày khám không hợp lệ. Dùng định dạng DD/MM/YYYY.")
  }

  const day = viMatch[1].padStart(2, "0")
  const month = viMatch[2].padStart(2, "0")
  const year = viMatch[3] ?? String(new Date().getFullYear())

  return `${year}-${month}-${day}`
}

function mapFollowUpPlanToApi(plan: VisitFollowUpPlan): FollowUpPlanApiPayload {
  return {
    followUpDate: plan.followUpDate,
    reminderDaysBefore: plan.reminderDaysBefore,
    treatmentStatus: TREATMENT_STATUS_TO_API[plan.treatmentStatus],
  }
}

function mapHerbToApi(herb: Herb): VisitHerbApiPayload {
  const payload: VisitHerbApiPayload = {
    name: herb.name.trim(),
    weight: herb.weight.trim(),
  }

  if (herb.medicineId) payload.medicineId = herb.medicineId
  if (herb.unit) payload.unit = herb.unit
  if (herb.quantity != null) payload.quantity = herb.quantity
  if (herb.unitPrice != null) payload.unitPrice = herb.unitPrice

  const lineTotal =
    herb.lineTotal ??
    (herb.quantity != null && herb.unitPrice != null
      ? herb.quantity * herb.unitPrice
      : undefined)
  if (lineTotal != null) payload.lineTotal = lineTotal
  if (herb.decoctionOrder) payload.decoctionOrder = herb.decoctionOrder
  if (herb.decoctionPrep) payload.decoctionPrep = herb.decoctionPrep
  if (herb.lots?.[0]) payload.lotId = herb.lots[0].lotId
  if (herb.lots?.[1]) payload.secondLotId = herb.lots[1].lotId

  return payload
}

function mapPrescriptionToApi(
  rx: VisitPrescription
): VisitPrescriptionApiPayload | null {
  const formula = rx.formula.trim()
  const dosage = rx.dosage.trim()
  const herbs = rx.herbs.map(mapHerbToApi)
  if (!formula && !dosage && herbs.length === 0) return null

  const doseCount =
    rx.doseCount != null && rx.doseCount >= 1
      ? Math.floor(rx.doseCount)
      : undefined
  const preparationFee = normalizePreparationFee(rx.preparationFee)

  return {
    formula: formula || undefined,
    dosage: dosage || undefined,
    ...(doseCount != null ? { doseCount } : {}),
    usageMethod: rx.usageMethod ?? DEFAULT_HERB_USAGE_METHOD,
    ...(preparationFee > 0 ? { preparationFee } : {}),
    herbs: herbs.length ? herbs : undefined,
  }
}

function mapIndicationsToApi(
  indications: VisitIndication[] = []
): VisitIndicationApiPayload[] {
  return indications
    .filter(
      (item) =>
        item.catalogServiceId && (!item.status || item.status === "PENDING")
    )
    .map((item) => {
      if (!(item.sessionCount >= 1)) {
        throw new Error("Số buổi chỉ định phải từ 1 trở lên.")
      }
      return {
        catalogServiceId: item.catalogServiceId,
        acupoints: item.acupoints.trim() || undefined,
        minutes: item.minutes && item.minutes > 0 ? item.minutes : undefined,
        sessionCount: Math.floor(item.sessionCount),
        note: item.note.trim() || undefined,
      }
    })
}

interface MapVisitBodyOptions {
  /** Không gửi kê đơn / chẩn đoán (thiếu quyền visits:prescribe). Mạch chẩn vẫn gửi (visits:write). */
  omitPrescribeFields?: boolean
}
/** Chỉ gửi mạch chẩn khi có dữ liệu. */
function mapPulseDiagnosisToApi(
  visit: Partial<Visit>
): VisitBodyApiPayload["pulseDiagnosis"] {
  const pulseDiagnosis = visit.pulseDiagnosis
  const hasPulseDiagnosis =
    pulseDiagnosis?.ta || pulseDiagnosis?.huu || pulseDiagnosis?.bung
  if (!hasPulseDiagnosis) return undefined
  return {
    ta: pulseDiagnosis?.ta?.trim() || undefined,
    huu: pulseDiagnosis?.huu?.trim() || undefined,
    bung: pulseDiagnosis?.bung?.trim() || undefined,
  }
}

function mapVisitBodyToApi(
  visit: Partial<Visit>,
  options?: MapVisitBodyOptions
): VisitBodyApiPayload {
  const mode = visit.mode ?? "Trực tiếp"
  const status = visit.status ?? "Tái khám"
  const dateSource = visit.date?.trim()

  if (!visit.title?.trim()) {
    throw new Error("Tiêu đề lần khám là bắt buộc.")
  }
  if (!dateSource) {
    throw new Error("Ngày khám là bắt buộc.")
  }
  if (!visit.doctor?.trim()) {
    throw new Error("Bác sĩ khám là bắt buộc.")
  }
  if (!visit.location?.trim()) {
    throw new Error("Địa điểm là bắt buộc.")
  }

  const base: VisitBodyApiPayload = {
    title: visit.title.trim(),
    visitDate: parseViDateToIso(dateSource),
    doctorName: visit.doctor.trim(),
    mode: VISIT_MODE_TO_API[mode],
    location: visit.location.trim(),
    status: VISIT_STATUS_TO_API[status],
    bloodPressure: visit.bloodPressure?.trim() || undefined,
    pulse: visit.pulse?.trim() || undefined,
    symptoms: visit.symptoms?.trim() || undefined,
    indications: mapIndicationsToApi(visit.indications),
    pulseDiagnosis: mapPulseDiagnosisToApi(visit),
  }

  if (options?.omitPrescribeFields) return base

  return {
    ...base,
    labResults: visit.labResults?.trim() || undefined,
    prescriptions: visit.prescriptions
      ?.map(mapPrescriptionToApi)
      .filter((rx): rx is VisitPrescriptionApiPayload => rx != null),
  }
}

export function mapVisitFormToCreatePayload(
  visit: Partial<Visit>,
  options?: MapVisitBodyOptions
): CreateMedicalVisitApiPayload {
  const payload: CreateMedicalVisitApiPayload = {
    visit: mapVisitBodyToApi(visit, options),
  }

  if (visit.followUpPlan?.followUpDate) {
    payload.followUpPlan = mapFollowUpPlanToApi(visit.followUpPlan)
  }

  return payload
}

export function mapVisitFormToUpdatePayload(
  visit: Partial<Visit>,
  options?: MapVisitBodyOptions
): UpdateMedicalVisitApiPayload {
  const payload: UpdateMedicalVisitApiPayload = {
    visit: mapVisitBodyToApi(visit, options),
  }

  if (visit.followUpPlan?.followUpDate) {
    payload.followUpPlan = mapFollowUpPlanToApi(visit.followUpPlan)
  } else {
    payload.followUpPlan = null
  }

  return payload
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message
    if (typeof message === "string") return message
    if (Array.isArray(message)) return message.join(", ")
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return "Không thể lưu phiếu khám. Vui lòng thử lại."
}
