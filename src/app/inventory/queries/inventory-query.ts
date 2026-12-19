import { queryOptions } from "@tanstack/react-query"

import {
  fetchClimateLogs,
  fetchDispensableLots,
  fetchInventoryAlerts,
  fetchMedicineAvailability,
  fetchStock,
  fetchStockLots,
  fetchLotTrace,
  fetchStocktakeLots,
  fetchStocktakes,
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
/**
 * Lấy các lô vị có thể được phát hành cho vị trong cơ sở dữ liệu.
 * */
export function dispensableLotsQueryOptions(
  clinicId: string,
  medicineId: string
) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "dispensable-lots", clinicId, medicineId],
    queryFn: () => fetchDispensableLots(clinicId, medicineId),
    enabled: Boolean(clinicId && medicineId),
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

export function stocktakeLotsQueryOptions(params: InventoryParams) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "stocktake-lots", params],
    queryFn: () => fetchStocktakeLots(params),
  })
}

export function stocktakesQueryOptions(params: InventoryParams) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "stocktakes", params],
    queryFn: () => fetchStocktakes(params),
  })
}

export function lotTraceQueryOptions(clinicId: string, lotNumber: string) {
  const q = lotNumber.trim()
  return queryOptions({
    queryKey: [...inventoryKeys.all, "lot-trace", clinicId, q],
    queryFn: () => fetchLotTrace(clinicId, q),
    enabled: Boolean(clinicId && q),
  })
}
