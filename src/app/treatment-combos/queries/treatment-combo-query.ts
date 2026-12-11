import { queryOptions } from "@tanstack/react-query"
import { fetchTreatmentCombos } from "../services/treatment-combo-api"

export const treatmentComboKeys = {
  all: ["treatment-combos"] as const,
  list: () => [...treatmentComboKeys.all, "list"] as const,
}

export function treatmentComboListQueryOptions() {
  return queryOptions({
    queryKey: treatmentComboKeys.list(),
    queryFn: fetchTreatmentCombos,
    staleTime: 60_000,
  })
}
