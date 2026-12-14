import { queryOptions } from "@tanstack/react-query"
import { fetchMedicineById, fetchMedicines } from "../services/medicine-api"
import type { FetchMedicinesParams } from "../types/medicine"

export const medicineKeys = {
  all: ["medicines"] as const,
  list: (filters: FetchMedicinesParams) =>
    [...medicineKeys.all, "list", filters] as const,
  detail: (id: string) => [...medicineKeys.all, "detail", id] as const,
}

export function medicineListQueryOptions(filters: FetchMedicinesParams) {
  return queryOptions({
    queryKey: medicineKeys.list(filters),
    queryFn: () => fetchMedicines(filters),
    staleTime: 300_000, // 5 minutes
  })
}

export function medicineDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: medicineKeys.detail(id),
    queryFn: () => fetchMedicineById(id),
    staleTime: 300_000,
  })
}
