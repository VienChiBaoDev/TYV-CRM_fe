import { queryOptions } from "@tanstack/react-query"

import {
  fetchCabinetStock,
  fetchClimateLogs,
  fetchDispensableLots,
  fetchInventoryAlerts,
  fetchLotTrace,
  fetchMedicineAvailability,
  fetchStock,
  fetchStockLots,
  fetchStocktakeLots,
  fetchStocktakes,
  fetchStockTransfer,
  fetchStockTransfers,
  fetchWarehouseLocations,
  type InventoryParams,
  type StockTransferStatus,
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
/** Lấy danh sách vị trí kho. */
export function warehouseLocationsQueryOptions(clinicId: string) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "locations", clinicId],
    queryFn: () => fetchWarehouseLocations(clinicId),
    enabled: Boolean(clinicId),
    staleTime: 60_000,
  })
}
/** Lấy tồn kho của tủ. */
export function cabinetStockQueryOptions(params: InventoryParams) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "cabinet-stock", params],
    queryFn: () => fetchCabinetStock(params),
  })
}
/** Lấy danh sách phiếu xuất kho. */
export function stockTransfersQueryOptions(params: {
  clinicId: string
  status?: StockTransferStatus
  page?: number
  limit?: number
}) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "transfers", params],
    queryFn: () => fetchStockTransfers(params),
  })
}
/** Lấy chi tiết phiếu xuất kho. */
export function stockTransferQueryOptions(id: string | null) {
  return queryOptions({
    queryKey: [...inventoryKeys.all, "transfer", id],
    queryFn: () => fetchStockTransfer(id ?? ""),
    enabled: Boolean(id),
  })
}
/** Lấy lịch sử lô. */
export function lotTraceQueryOptions(clinicId: string, lotNumber: string) {
  const q = lotNumber.trim()
  return queryOptions({
    queryKey: [...inventoryKeys.all, "lot-trace", clinicId, q],
    queryFn: () => fetchLotTrace(clinicId, q),
    enabled: Boolean(clinicId && q),
  })
}
