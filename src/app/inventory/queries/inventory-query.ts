import { queryOptions } from "@tanstack/react-query"

import {
  fetchClimateLogs,
  fetchInventoryAlerts,
  fetchMedicineAvailability,
  fetchStock,
  fetchStockLots,
  type InventoryParams,
} from "../services/inventory-api"

export const inventoryKeys = {
  all: ["inventory"] as const,
}

export function stockLotsQueryOptions(params: InventoryParams) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "lots", params],
    queryFn: () => fetchStockLots(params),
  })
}

export function stockQueryOptions(params: InventoryParams) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "stock", params],
    queryFn: () => fetchStock(params),
  })
}
/**
 * Lấy tồn kho của các vị theo danh sách ID vị trong cơ sở dữ liệu.
 * */
export function medicineAvailabilityQueryOptions(
  clinicId: string,
  medicineIds: string[]
) {
  const ids = [...medicineIds].sort()
  return queryOptions({
    queryKey: [...inventoryKeys.all, "availability", clinicId, ids],
    queryFn: () => fetchMedicineAvailability(clinicId, ids),
    enabled: Boolean(clinicId && ids.length),
    staleTime: 15_000,
  })
}

export function inventoryAlertsQueryOptions(clinicId: string) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "alerts", clinicId],
    queryFn: () => fetchInventoryAlerts(clinicId),
  })
}

export function climateLogsQueryOptions(params: InventoryParams) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "climate", params],
    queryFn: () => fetchClimateLogs(params),
  })
}
