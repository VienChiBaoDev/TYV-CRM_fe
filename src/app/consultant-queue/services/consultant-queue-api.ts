import type { VisitIndicationApiResponse } from "@/app/medical-records/mappers/map-patient-response"
import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { PaginatedResponse } from "@/types/pagination"

export interface PendingIndicationVisit {
  visitId: string
  visitNumber: number
  visitTitle: string
  visitDate: string
  doctorName: string
  patientId: string
  patientCode: string
  patientName: string
  patientPhone: string
  items: VisitIndicationApiResponse[]
}

export interface UpcomingTreatment {
  serviceId: string
  serviceName: string
  patientId: string
  patientCode: string
  patientName: string
  patientPhone: string
  lastSessionNumber: number
  completedSessions: number
  sessionTotal: number
  /** YYYY-MM-DD */
  nextTreatmentDate: string
  nextContent: string | null
  /** ISO, null = chưa đặt lịch */
  nextAppointmentAt: string | null
}

export async function fetchPendingIndications(params: {
  clinicId: string
  page: number
  limit: number
  search?: string
}): Promise<PaginatedResponse<PendingIndicationVisit>> {
  const { data } = await httpService.get<
    PaginatedResponse<PendingIndicationVisit>
  >(API_PATHS.visitIndications.pending, { params })
  return data
}

export async function declineVisitIndications(
  visitId: string,
  reason: string
): Promise<void> {
  await httpService.patch(API_PATHS.visitIndications.decline(visitId), {
    reason,
  })
}

export async function fetchUpcomingTreatments(params: {
  clinicId: string
  from: string
  to: string
}): Promise<UpcomingTreatment[]> {
  const { data } = await httpService.get<UpcomingTreatment[]>(
    API_PATHS.treatmentSchedule.upcoming,
    { params }
  )
  return data
}
