import { queryOptions } from "@tanstack/react-query"

import {
  fetchVisitIntakes,
  fetchVisitJourney,
} from "@/app/medical-records/services/visit-intake-api"

export const visitIntakeKeys = {
  all: ["visit-intake"] as const,
  list: (patientId: string) => [...visitIntakeKeys.all, patientId] as const,
  journey: (patientId: string, intakeId: string) =>
    [...visitIntakeKeys.list(patientId), intakeId, "journey"] as const,
}

export function visitIntakesQueryOptions(patientId: string) {
  return queryOptions({
    queryKey: visitIntakeKeys.list(patientId),
    queryFn: () => fetchVisitIntakes(patientId),
    enabled: Boolean(patientId),
    staleTime: 30_000,
  })
}

export function visitJourneyQueryOptions(patientId: string, intakeId: string) {
  return queryOptions({
    queryKey: visitIntakeKeys.journey(patientId, intakeId),
    queryFn: () => fetchVisitJourney(patientId, intakeId),
    enabled: Boolean(patientId && intakeId),
    staleTime: 30_000,
  })
}
