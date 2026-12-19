import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"

import type { MedicineKind } from "@/app/medicines/data/medicine-kinds"
import { DataTable } from "@/components/data-table/data-table"
import { formatIsoDateToVi } from "@/lib/date-vi"
import { stockQueryOptions } from "../queries/inventory-query"
import type { StockRow, StockStatus } from "../services/inventory-api"
import { StatusBadge } from "./StatusBadge"

const STATUS: Record<
  StockStatus,
  { label: string; tone: "warning" | "danger" }
> = {
  EXPIRED: { label: "Hết hạn", tone: "danger" },
  EXPIRING: { label: "Sắp hết hạn", tone: "warning" },
  OUT_OF_STOCK: { label: "Hết hàng", tone: "danger" },
  LOW_STOCK: { label: "Sắp hết hàng", tone: "warning" },
}

const formatNumber = (value: number) => value.toLocaleString("vi-VN")

const columns: ColumnDef<StockRow>[] = [
  {
    id: "name",
    header: "Tên",
    cell: ({ row }) => (
      <span className="font-medium text-slate-800">{row.original.name}</span>
    ),
  },
  { accessorKey: "lotNumber", header: "Số lô" },
  {
    id: "expiresAt",
    header: "HSD",
    cell: ({ row }) =>
      row.original.expiresAt ? formatIsoDateToVi(row.original.expiresAt) : "—",
  },
  { accessorKey: "unit", header: "Đơn vị" },
  {
    id: "available",
    header: "Tồn khả dụng",
    cell: ({ row }) => formatNumber(row.original.availableQuantity),
  },
  {
    id: "total",
    header: "Tồn tổng",
    cell: ({ row }) => formatNumber(row.original.totalQuantity),
  },
  {
    id: "minStock",
    header: "Tồn tối thiểu",
    cell: ({ row }) => formatNumber(row.original.minStock),
  },
  {
    id: "status",
    header: "Trạng thái",
    cell: ({ row }) =>
      row.original.statuses.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {row.original.statuses.map((status) => (
            <StatusBadge key={status} tone={STATUS[status].tone}>
              {STATUS[status].label}
            </StatusBadge>
          ))}
        </div>
      ) : (
        "—"
      ),
  },
]

export function StockTab({
  clinicId,
  kind,
  search,
  status,
}: {
  clinicId: string
  kind?: MedicineKind
  search?: string
  status?: StockStatus
}) {
  const { data, isLoading, isError } = useQuery(
    stockQueryOptions({ clinicId, kind, search, status })
  )
  if (isError) {
    return <p className="text-sm text-red-600">Không tải được tồn kho.</p>
  }
  return (
    <DataTable
      columns={columns}
      data={data ?? []}
      loading={isLoading}
      classNameTable="!space-y-0 border-0 !p-0 shadow-none"
    />
  )
}
