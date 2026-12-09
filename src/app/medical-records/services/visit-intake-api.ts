import httpService from "@/services/httpService"

/** Phiếu sàng lọc lâm sàng trước khám — khớp BE `VisitIntakeResponse`. */
export interface VisitIntake {
  id: string
  visitId: string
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
  updatedAt: string
}

export interface JourneyStep {
  key: "booked" | "arrived" | "screening" | "ready"
  at: string
}

export type VisitIntakePayload = Omit<
  VisitIntake,
  "id" | "visitId" | "updatedAt" | "checkedByName" | "readyAt" | "readyByName"
>

const intakePath = (patientId: string, visitId: string) =>
  `/patients/${patientId}/visits/${visitId}/intake`

/** null nếu lần khám chưa có phiếu (BE trả body rỗng). */
export async function fetchVisitIntake(
  patientId: string,
  visitId: string
): Promise<VisitIntake | null> {
  const { data } = await httpService.get<VisitIntake | "">(
    intakePath(patientId, visitId)
  )
  return data || null
}

export async function saveVisitIntake(
  patientId: string,
  visitId: string,
  payload: VisitIntakePayload
): Promise<VisitIntake> {
  const { data } = await httpService.put<VisitIntake>(
    intakePath(patientId, visitId),
    payload
  )
  return data
}

/** Sẵn sàng khám — BE từ chối nếu phiếu đã lưu còn thiếu mục bắt buộc. */
export async function markVisitIntakeReady(
  patientId: string,
  visitId: string
): Promise<VisitIntake> {
  const { data } = await httpService.post<VisitIntake>(
    `${intakePath(patientId, visitId)}/ready`
  )
  return data
}

export async function fetchVisitJourney(
  patientId: string,
  visitId: string
): Promise<JourneyStep[]> {
  const { data } = await httpService.get<JourneyStep[]>(
    `${intakePath(patientId, visitId)}/journey`
  )
  return data
}
