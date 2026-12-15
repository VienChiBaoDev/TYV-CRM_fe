import { queryOptions } from "@tanstack/react-query"
import {
  fetchPendingIndications,
  fetchUpcomingTreatments,
} from "../services/consultant-queue-api"

export const visitIndicationKeys = {
  all: ["visit-indications"] as const,
  pending: (params: Record<string, unknown>) =>
    [...visitIndicationKeys.all, "pending", params] as const,
}

export const upcomingTreatmentKeys = {
  all: ["upcoming-treatments"] as const,
  list: (params: Record<string, unknown>) =>
    [...upcomingTreatmentKeys.all, params] as const,
}

export function pendingIndicationsQueryOptions(params: {
  clinicId: string
  page: number
  limit: number
  search?: string
}) {
  return queryOptions({
    queryKey: visitIndicationKeys.pending(params),
    queryFn: () => fetchPendingIndications(params),
    enabled: Boolean(params.clinicId),
    staleTime: 15_000,
  })
}

export function upcomingTreatmentsQueryOptions(params: {
  clinicId: string
  from: string
  to: string
}) {
  return queryOptions({
    queryKey: upcomingTreatmentKeys.list(params),
    queryFn: () => fetchUpcomingTreatments(params),
    enabled: Boolean(params.clinicId && params.from && params.to),
    staleTime: 15_000,
  })
}
