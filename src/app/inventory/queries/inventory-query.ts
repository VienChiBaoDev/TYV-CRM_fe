import { queryOptions } from "@tanstack/react-query"

import {
  fetchClimateLogs,
  fetchInventoryAlerts,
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
