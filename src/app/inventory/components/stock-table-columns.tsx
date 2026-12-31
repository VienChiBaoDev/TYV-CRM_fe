import type { ColumnDef } from "@tanstack/react-table"

import { formatIsoDateToVi } from "@/lib/date-vi"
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

export const STOCK_TABLE_COLUMNS: ColumnDef<StockRow>[] = [
  {
    id: "name",
    header: "Tên",
    cell: ({ row }) => (
      <span className="font-medium text-slate-800">{row.original.name}</span>
    ),
  },
  { accessorKey: "lotNumber", header: "Số lô" },
  {
    id: "location",
    header: "Vị trí",
    cell: ({ row }) => row.original.locationName,
  },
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
