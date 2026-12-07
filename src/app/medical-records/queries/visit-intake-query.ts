import { queryOptions } from "@tanstack/react-query"

import {
  fetchVisitIntake,
  fetchVisitJourney,
} from "@/app/medical-records/services/visit-intake-api"

export const visitIntakeKeys = {
  all: ["visit-intake"] as const,
  detail: (patientId: string, visitId: string) =>
    [...visitIntakeKeys.all, patientId, visitId] as const,
  journey: (patientId: string, visitId: string) =>
    [...visitIntakeKeys.detail(patientId, visitId), "journey"] as const,
}

export function visitIntakeQueryOptions(patientId: string, visitId: string) {
  return queryOptions({
    queryKey: visitIntakeKeys.detail(patientId, visitId),
    queryFn: () => fetchVisitIntake(patientId, visitId),
    enabled: Boolean(patientId && visitId),
    staleTime: 30_000,
  })
}

export function visitJourneyQueryOptions(patientId: string, visitId: string) {
  return queryOptions({
    queryKey: visitIntakeKeys.journey(patientId, visitId),
    queryFn: () => fetchVisitJourney(patientId, visitId),
    enabled: Boolean(patientId && visitId),
    staleTime: 30_000,
  })
}
