import httpService from "@/services/httpService"

/** Phiếu lâm sàng của khách — khớp BE `VisitIntakeResponse`. */
export interface VisitIntake {
  id: string
  /** Lần khám gần nhất lúc tạo phiếu (null nếu khách chưa có lần khám) */
  visitId: string | null
  reason: string | null
  onset: string | null
  onsetType: string | null
  site: string | null
  worstSymptom: string | null
  painScale: number | null
  previousTreatment: string | null
  bringDocs: boolean | null
  safety: Record<string, string>
  safetyNote: string | null
  allergy: string | null
  noAllergy: boolean
  pregnancyStatus: string | null
  pregnancyWeek: string | null
  medications: string | null
  otherHistory: string | null
  obstetricHistory: string | null
  habits: string | null
  familyHistory: string | null
  life: Record<string, string[] | string>
  systolic: number | null
  diastolic: number | null
  pulse: number | null
  temperature: number | null
  spo2: number | null
  weightKg: number | null
  heightCm: number | null
  spine: Record<string, string>
  redFlag: boolean
  redFlagNote: string | null
  goal: string | null
  timePreference: string[]
  infectionControl: string[]
  checkedById: string | null
  checkedByName: string | null
  alertAcknowledged: boolean
  readyAt: string | null
  readyByName: string | null
  createdAt: string
  updatedAt: string
}

export interface JourneyStep {
  key: "booked" | "arrived" | "screening" | "ready"
  at: string
}

export type VisitIntakePayload = Omit<
  VisitIntake,
  | "id"
  | "visitId"
  | "createdAt"
  | "updatedAt"
  | "checkedByName"
  | "readyAt"
  | "readyByName"
>

const intakesPath = (patientId: string) => `/patients/${patientId}/intakes`

/** Các phiếu lâm sàng của khách, mới nhất trước. */
export async function fetchVisitIntakes(
  patientId: string
): Promise<VisitIntake[]> {
  const { data } = await httpService.get<VisitIntake[]>(intakesPath(patientId))
  return data
}

/** intakeId null: tạo phiếu mới (chỉ khi bác sĩ bấm Thêm lâm sàng rồi lưu). */
export async function saveVisitIntake(
  patientId: string,
  intakeId: string | null,
  payload: VisitIntakePayload
): Promise<VisitIntake> {
  const { data } = intakeId
    ? await httpService.put<VisitIntake>(
        `${intakesPath(patientId)}/${intakeId}`,
        payload
      )
    : await httpService.post<VisitIntake>(intakesPath(patientId), payload)
  return data
}

/** Sẵn sàng khám — không trường nào bắt buộc; BE chỉ chặn khi cảnh báo đỏ chưa được xác nhận. */
export async function markVisitIntakeReady(
  patientId: string,
  intakeId: string
): Promise<VisitIntake> {
  const { data } = await httpService.post<VisitIntake>(
    `${intakesPath(patientId)}/${intakeId}/ready`
  )
  return data
}

export async function fetchVisitJourney(
  patientId: string,
  intakeId: string
): Promise<JourneyStep[]> {
  const { data } = await httpService.get<JourneyStep[]>(
    `${intakesPath(patientId)}/${intakeId}/journey`
  )
  return data
}
