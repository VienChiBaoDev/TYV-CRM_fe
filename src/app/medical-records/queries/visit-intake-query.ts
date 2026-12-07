import { queryOptions } from "@tanstack/react-query"

import { fetchVisitIntake } from "@/app/medical-records/services/visit-intake-api"

export const visitIntakeKeys = {
  all: ["visit-intake"] as const,
  detail: (patientId: string, visitId: string) =>
    [...visitIntakeKeys.all, patientId, visitId] as const,
}

export function visitIntakeQueryOptions(patientId: string, visitId: string) {
  return queryOptions({
    queryKey: visitIntakeKeys.detail(patientId, visitId),
    queryFn: () => fetchVisitIntake(patientId, visitId),
    enabled: Boolean(patientId && visitId),
    staleTime: 30_000,
  })
}
