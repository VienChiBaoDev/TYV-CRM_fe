import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { PaginatedResponse } from "@/types/pagination"
import type {
  AdvisorPatientRow,
  AssistantCheckInItem,
  AssistantCheckInReason,
  DashboardMeResponse,
  DashboardPeriod,
} from "../types/dashboard"

export async function fetchMyDashboard(
  params: {
    clinicId: string
    period: DashboardPeriod
  },
  signal?: AbortSignal
): Promise<DashboardMeResponse> {
  const { data } = await httpService.get<DashboardMeResponse>(
    API_PATHS.dashboard.me,
    { params, signal }
  )
  return data
}

interface DashboardListParams {
  clinicId: string
  page: number
  limit: number
}

export interface AdvisorPatientsParams extends DashboardListParams {
  search: string
}

export interface AssistantCheckInsParams extends DashboardListParams {
  reason: AssistantCheckInReason
}

export async function fetchAdvisorPatients(
  params: AdvisorPatientsParams,
  signal: AbortSignal
): Promise<PaginatedResponse<AdvisorPatientRow>> {
  const { data } = await httpService.get<PaginatedResponse<AdvisorPatientRow>>(
    API_PATHS.dashboard.advisorPatients,
    { params, signal }
  )
  return data
}

export async function fetchAssistantCheckIns(
  params: AssistantCheckInsParams,
  signal: AbortSignal
): Promise<PaginatedResponse<AssistantCheckInItem>> {
  const { data } = await httpService.get<
    PaginatedResponse<AssistantCheckInItem>
  >(API_PATHS.dashboard.assistantCheckIns, { params, signal })
  return data
}
