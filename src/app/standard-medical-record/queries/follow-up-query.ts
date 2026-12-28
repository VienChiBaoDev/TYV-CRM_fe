import type { PaginatedMeta } from "@/types/pagination"
import { DEFAULT_LIMIT, DEFAULT_PAGE } from "@/types/pagination"
import { queryOptions } from "@tanstack/react-query"
import { UPCOMING_DAYS_AHEAD } from "../components/FollowUpSchedule"
import {
  mapToClinicalAssessment,
  mapToFollowUpSchedule,
} from "../mappers/map-follow-up-response"
import {
  fetchOverdueFollowUps,
  fetchPendingAssessments,
  fetchUpcomingFollowUps,
} from "../services/follow-up-service"
import type { FollowUpListTab } from "../types/follow-up-tab"

export interface FollowUpListQueryParams {
  clinicId?: string
  page?: number
  limit?: number
  followUpScope?: FollowUpListTab
}

export interface MappedPaginatedResult<T> {
  data: T[]
  meta: PaginatedMeta
}

export const followUpKeys = {
  all: ["follow-ups"] as const,
  upcoming: (params: FollowUpListQueryParams & { daysAhead?: number }) =>
    [
      ...followUpKeys.all,
      "upcoming",
      params.clinicId,
      params.daysAhead ?? UPCOMING_DAYS_AHEAD,
      params.page ?? DEFAULT_PAGE,
      params.limit ?? DEFAULT_LIMIT,
    ] as const,
  overdue: (params: FollowUpListQueryParams) =>
    [
      ...followUpKeys.all,
      "overdue",
      params.clinicId,
      params.page ?? DEFAULT_PAGE,
      params.limit ?? DEFAULT_LIMIT,
    ] as const,
  pendingAssessment: (params: FollowUpListQueryParams) =>
    [
      ...followUpKeys.all,
      "pending-assessment",
      params.clinicId,
      params.followUpScope ?? "upcoming",
      params.page ?? DEFAULT_PAGE,
      params.limit ?? DEFAULT_LIMIT,
    ] as const,
}

export function upcomingFollowUpsQueryOptions(
  params: FollowUpListQueryParams & { daysAhead?: number }
) {
  return queryOptions({
    queryKey: followUpKeys.upcoming(params),
    queryFn: async (): Promise<
      MappedPaginatedResult<ReturnType<typeof mapToFollowUpSchedule>>
    > => {
      const response = await fetchUpcomingFollowUps(params)
      return {
        data: response.data.map(mapToFollowUpSchedule),
        meta: response.meta,
      }
    },
    enabled: Boolean(params.clinicId),
  })
}
/**
 * Hàm này trả về các lịch tái khám đã quá hạn.
 */
export function overdueFollowUpsQueryOptions(params: FollowUpListQueryParams) {
  return queryOptions({
    queryKey: followUpKeys.overdue(params),
    queryFn: async (): Promise<
      MappedPaginatedResult<ReturnType<typeof mapToFollowUpSchedule>>
    > => {
      const response = await fetchOverdueFollowUps(params)
      return {
        data: response.data.map(mapToFollowUpSchedule),
        meta: response.meta,
      }
    },
    enabled: Boolean(params.clinicId),
  })
}

export function pendingAssessmentsQueryOptions(
  params: FollowUpListQueryParams
) {
  return queryOptions({
    queryKey: followUpKeys.pendingAssessment(params),
    queryFn: async (): Promise<
      MappedPaginatedResult<ReturnType<typeof mapToClinicalAssessment>>
    > => {
      const response = await fetchPendingAssessments(params)
      return {
        data: response.data.map(mapToClinicalAssessment),
        meta: response.meta,
      }
    },
    enabled: Boolean(params.clinicId),
  })
}
