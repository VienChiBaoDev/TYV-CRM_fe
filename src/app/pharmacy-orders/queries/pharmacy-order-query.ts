import { queryOptions } from "@tanstack/react-query"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import {
  fetchActivePharmacyOrderForVisit,
  fetchPharmacyOrderById,
  fetchPharmacyOrders,
} from "../services/pharmacy-order-api"

export const pharmacyOrderKeys = {
  all: ["pharmacy-orders"] as const,
  list: (params: Record<string, unknown>) =>
    [...pharmacyOrderKeys.all, "list", params] as const,
  detail: (id: string) => [...pharmacyOrderKeys.all, "detail", id] as const,
  activeByVisit: (patientId: string, visitId: string) =>
    [...pharmacyOrderKeys.all, "visit", patientId, visitId] as const,
}

export function pharmacyOrderListQueryOptions(params: {
  clinicId: string
  page: number
  limit: number
  status?: PharmacyOrderStatus
  search?: string
}) {
  return queryOptions({
    queryKey: pharmacyOrderKeys.list(params),
    queryFn: () => fetchPharmacyOrders(params),
    enabled: Boolean(params.clinicId),
    staleTime: 15_000,
  })
}

export function pharmacyOrderDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: pharmacyOrderKeys.detail(id),
    queryFn: () => fetchPharmacyOrderById(id),
    enabled: Boolean(id),
  })
}

export function activePharmacyOrderByVisitQueryOptions(
  patientId: string,
  visitId: string
) {
  return queryOptions({
    queryKey: pharmacyOrderKeys.activeByVisit(patientId, visitId),
    queryFn: () => fetchActivePharmacyOrderForVisit(patientId, visitId),
    enabled: Boolean(patientId && visitId),
  })
}
