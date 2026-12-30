import { useQuery } from "@tanstack/react-query"

import type { MedicineKind } from "@/app/medicines/data/medicine-kinds"
import { DataTable } from "@/components/data-table/data-table"
import type { WarehouseLocationCode } from "../data/warehouse-locations"
import { stockQueryOptions } from "../queries/inventory-query"
import type { StockStatus } from "../services/inventory-api"
import { STOCK_TABLE_COLUMNS } from "./stock-table-columns"

export function StockTab({
  clinicId,
  kind,
  search,
  status,
  locationCode,
}: {
  clinicId: string
  kind?: MedicineKind
  search?: string
  status?: StockStatus
  locationCode?: WarehouseLocationCode
}) {
  const { data, isLoading, isError } = useQuery(
    stockQueryOptions({ clinicId, kind, search, status, locationCode })
  )
  if (isError) {
    return <p className="text-sm text-red-600">Không tải được tồn kho.</p>
  }
  return (
    <DataTable
      columns={STOCK_TABLE_COLUMNS}
      data={data ?? []}
      loading={isLoading}
      classNameTable="!space-y-0 border-0 !p-0 shadow-none"
    />
  )
}
