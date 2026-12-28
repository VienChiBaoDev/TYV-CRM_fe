import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { PaginatedResponse } from "@/types/pagination"
import { DEFAULT_LIMIT, DEFAULT_PAGE } from "@/types/pagination"
import type {
  FollowUpScheduleApiResponse,
  PendingAssessmentApiResponse,
  RescheduleFollowUpPayload,
  ScheduleFollowUpPayload,
  SubmitAssessmentPayload,
} from "../interfaces/StandardMedicalRecord"
import type { FollowUpListTab } from "../types/follow-up-tab"

interface FollowUpListParams {
  clinicId?: string
  page?: number
  limit?: number
  followUpScope?: FollowUpListTab
}
/**
 * Hàm này trả về các lịch tái khám đã quá hạn.
 */
export async function fetchOverdueFollowUps(
  params?: FollowUpListParams
): Promise<PaginatedResponse<FollowUpScheduleApiResponse>> {
  const { data } = await httpService.get<
    PaginatedResponse<FollowUpScheduleApiResponse>
  >(API_PATHS.followUps.overdue, {
    params: {
      clinicId: params?.clinicId,
      page: params?.page ?? DEFAULT_PAGE,
      limit: params?.limit ?? DEFAULT_LIMIT,
    },
  })
  return data
}

export async function fetchUpcomingFollowUps(
  params?: FollowUpListParams & { daysAhead?: number }
): Promise<PaginatedResponse<FollowUpScheduleApiResponse>> {
  const { data } = await httpService.get<
    PaginatedResponse<FollowUpScheduleApiResponse>
  >(API_PATHS.followUps.upcoming, {
    params: {
      clinicId: params?.clinicId,
      daysAhead: params?.daysAhead,
      page: params?.page ?? DEFAULT_PAGE,
      limit: params?.limit ?? DEFAULT_LIMIT,
    },
  })
  return data
}

export async function fetchPendingAssessments(
  params?: FollowUpListParams
): Promise<PaginatedResponse<PendingAssessmentApiResponse>> {
  const { data } = await httpService.get<
    PaginatedResponse<PendingAssessmentApiResponse>
  >(API_PATHS.followUps.pendingAssessment, {
    params: {
      clinicId: params?.clinicId,
      followUpScope: params?.followUpScope ?? "upcoming",
      page: params?.page ?? DEFAULT_PAGE,
      limit: params?.limit ?? DEFAULT_LIMIT,
    },
  })
  return data
}

export async function scheduleFollowUp(
  followUpId: string,
  payload: ScheduleFollowUpPayload
): Promise<FollowUpScheduleApiResponse> {
  const { data } = await httpService.patch<FollowUpScheduleApiResponse>(
    API_PATHS.followUps.scheduleFollowUp(followUpId),
    payload
  )
  return data
}

export async function submitAssessment(
  followUpId: string,
  payload: SubmitAssessmentPayload
): Promise<PendingAssessmentApiResponse> {
  const { data } = await httpService.patch<PendingAssessmentApiResponse>(
    API_PATHS.followUps.submitAssessment(followUpId),
    payload
  )
  return data
}

export async function rescheduleFollowUp(
  followUpId: string,
  payload: RescheduleFollowUpPayload
): Promise<FollowUpScheduleApiResponse> {
  const { data } = await httpService.patch<FollowUpScheduleApiResponse>(
    API_PATHS.followUps.rescheduleFollowUp(followUpId),
    payload
  )
  return data
}
