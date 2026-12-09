import httpService from "@/services/httpService"
import API_PATHS from "@/constants/apiPaths"

export const APPOINTMENT_STATUSES = [
  "BOOKED",
  "CONFIRMED",
  "CHECKED_IN",
  "DONE",
  "NO_SHOW",
  "CANCELLED",
] as const

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

export interface AppointmentPatient {
  id: string
  fullName: string
  patientCode: string
  phone: string
}

export interface CreateAppointmentPayload {
  patientId: string
  scheduledAt: string
  endedAt: string
  doctorId: string
  assistantId?: string
  doctorName?: string
  assistantName?: string
  note?: string
  serviceName?: string
  clinicId?: string
  roomId?: string
  bedId?: string
}

export interface UpdateAppointmentPayload {
  scheduledAt?: string
  endedAt?: string
  doctorId?: string
  assistantId?: string
  doctorName?: string
  assistantName?: string
  clinicId?: string
  status?: AppointmentStatus
  note?: string
  /** null = bỏ phòng/giường. */
  roomId?: string | null
  bedId?: string | null
}

export type AppointmentStage =
  | "booked"
  | "arrived"
  | "screening"
  | "ready"
  | "exam"
  | "treatment"
  | "done"

/** Chuyển khách đã tiếp nhận sang bước khám hoặc điều trị. */
export interface AdvanceStagePayload {
  stage: "EXAM" | "TREATMENT"
  /** Bỏ trống = giữ phòng/giường hiện tại; null = bỏ phòng. */
  roomId?: string | null
  bedId?: string | null
}

/** Phòng/giường chọn lúc tiếp nhận. Bỏ trống = giữ chỗ đã gán, null = bỏ chỗ. */
export interface CheckInAppointmentPayload {
  roomId?: string | null
  bedId?: string | null
}

export interface AppointmentPlaceRef {
  id: string
  name: string
}

export interface Appointment {
  id: string
  patientId: string
  scheduledAt: string
  endedAt: string
  doctorId: string | null
  assistantId: string | null
  doctorName: string | null
  assistantName: string | null
  clinicId: string
  status: AppointmentStatus
  note: string | null
  serviceName?: string | null
  visitId: string | null
  /** Phòng bệnh nhân nằm khi đã tiếp nhận; xong lịch thì phòng tự trống. */
  roomId: string | null
  bedId: string | null
  createdAt: string
  updatedAt: string
  patient?: AppointmentPatient
  /** Chỉ có ở API danh sách: tiến độ phiếu lâm sàng của lần khám */
  intakeStatus?: "screening" | "ready" | null
  /** Bước trong quy trình trong ngày; null với lịch hủy / không đến. */
  stage?: AppointmentStage | null
  examStartedAt?: string | null
  treatmentStartedAt?: string | null
  room?: AppointmentPlaceRef | null
  bed?: AppointmentPlaceRef | null
}

interface FetchAppointmentsParams {
  clinicId?: string
  from: string
  to: string
  status?: AppointmentStatus
  doctorId?: string
}

export async function fetchAppointments(
  params: FetchAppointmentsParams
): Promise<Appointment[]> {
  const { data } = await httpService.get<Appointment[]>(
    API_PATHS.appointments.list,
    {
      params,
    }
  )
  return data
}

export async function createAppointment(
  payload: CreateAppointmentPayload
): Promise<Appointment> {
  const { data } = await httpService.post<Appointment>(
    API_PATHS.appointments.create,
    payload
  )
  return data
}

export async function updateAppointment(
  id: string,
  payload: UpdateAppointmentPayload
): Promise<Appointment> {
  const { data } = await httpService.patch<Appointment>(
    API_PATHS.appointments.update(id),
    payload
  )
  return data
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const { data } = await httpService.patch<Appointment>(
    API_PATHS.appointments.update(id),
    { status: "CANCELLED" }
  )
  return data
}

export async function checkInAppointment(
  id: string,
  payload: CheckInAppointmentPayload
): Promise<Appointment> {
  const { data } = await httpService.post<Appointment>(
    API_PATHS.appointments.checkIn(id),
    payload
  )
  return data
}

export async function advanceAppointmentStage(
  id: string,
  payload: AdvanceStagePayload
): Promise<Appointment> {
  const { data } = await httpService.post<Appointment>(
    API_PATHS.appointments.stage(id),
    payload
  )
  return data
}

export async function completeAppointment(id: string): Promise<Appointment> {
  const { data } = await httpService.patch<Appointment>(
    API_PATHS.appointments.update(id),
    { status: "DONE" }
  )
  return data
}
