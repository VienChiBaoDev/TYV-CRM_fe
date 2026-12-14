import { queryOptions, type QueryKey } from "@tanstack/react-query"
import {
  fetchAdvisorPatients,
  fetchAssistantCheckIns,
  fetchMyDashboard,
  type AdvisorPatientsParams,
  type AssistantCheckInsParams,
} from "../services/dashboard-api"
import type { DashboardPeriod } from "../types/dashboard"

export const dashboardKeys = {
  all: ["dashboard"] as const,
  me: (clinicId: string, period: DashboardPeriod) =>
    [...dashboardKeys.all, "me", clinicId, period] as const,
  advisorPatients: ({ clinicId, search, page, limit }: AdvisorPatientsParams) =>
    [
      ...dashboardKeys.all,
      "advisor-patients",
      clinicId,
      search,
      page,
      limit,
    ] as const,
  assistantCheckIns: ({
    clinicId,
    reason,
    page,
    limit,
  }: AssistantCheckInsParams) =>
    [
      ...dashboardKeys.all,
      "assistant-check-ins",
      clinicId,
      reason,
      page,
      limit,
    ] as const,
}

/** Giữ dữ liệu lúc đổi kỳ, trang hoặc từ khóa trong cùng cơ sở. */
function keepSameClinic<T>(
  clinicId: string,
  data: T | undefined,
  previousKey: QueryKey | undefined
): T | undefined {
  return previousKey?.[2] === clinicId ? data : undefined
}

export function myDashboardQueryOptions(params: {
  clinicId: string
  period: DashboardPeriod
}) {
  return queryOptions({
    queryKey: dashboardKeys.me(params.clinicId, params.period),
    queryFn: () => fetchMyDashboard(params),
    enabled: Boolean(params.clinicId),
    placeholderData: (data, previous) =>
      keepSameClinic(params.clinicId, data, previous?.queryKey),
  })
}

export function advisorPatientsQueryOptions(params: AdvisorPatientsParams) {
  return queryOptions({
    queryKey: dashboardKeys.advisorPatients(params),
    queryFn: ({ signal }) => fetchAdvisorPatients(params, signal),
    enabled: Boolean(params.clinicId),
    placeholderData: (data, previous) =>
      keepSameClinic(params.clinicId, data, previous?.queryKey),
  })
}

export function assistantCheckInsQueryOptions(params: AssistantCheckInsParams) {
  return queryOptions({
    queryKey: dashboardKeys.assistantCheckIns(params),
    queryFn: ({ signal }) => fetchAssistantCheckIns(params, signal),
    enabled: Boolean(params.clinicId),
    placeholderData: (data, previous) =>
      keepSameClinic(params.clinicId, data, previous?.queryKey),
  })
}
