import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { CATALOG_SERVICE_STATUS } from "@/app/treatment-services/types/treatment-service"
import { Button } from "@/components/ui/button"
import {
  getComboListTotal,
  type TreatmentCombo,
} from "../types/treatment-combo"

interface ComboTableColumnsOptions {
  rowOffset: number
  canEdit: boolean
  onEdit: (combo: TreatmentCombo) => void
  onDelete: (combo: TreatmentCombo) => void
}

export function createComboTableColumns({
  rowOffset,
  canEdit,
  onEdit,
  onDelete,
}: ComboTableColumnsOptions): ColumnDef<TreatmentCombo>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-slate-500">{rowOffset + row.index + 1}</span>
      ),
    },
    {
      accessorKey: "code",
      header: "Mã",
      cell: ({ row }) => (
        <span className="font-mono text-slate-700">{row.original.code}</span>
      ),
    },
    {
      accessorKey: "name",
      header: "Tên combo",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-slate-800">{row.original.name}</p>
          <p className="text-xs text-slate-500">
            {row.original.items
              .map((item) => `${item.name} ×${item.quantity}`)
              .join(", ")}
          </p>
        </div>
      ),
    },
    {
      id: "listTotal",
      header: "Tổng giá lẻ",
      cell: ({ row }) => (
        <span className="text-slate-500 line-through">
          {formatPrice(getComboListTotal(row.original.items))}
        </span>
      ),
    },
    {
      accessorKey: "price",
      header: "Giá combo",
      cell: ({ row }) => (
        <span className="font-semibold text-slate-800">
          {formatPrice(row.original.price)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }) =>
        row.original.status === CATALOG_SERVICE_STATUS.ACTIVE ? (
          <span className="text-emerald-700">Hoạt động</span>
        ) : (
          <span className="text-slate-400">Ngừng</span>
        ),
    },
    {
      id: "actions",
      header: "Xử lý",
      cell: ({ row }) =>
        canEdit ? (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Sửa combo"
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Xóa combo"
              className="text-red-600 hover:text-red-700"
              onClick={() => onDelete(row.original)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : null,
    },
  ]
}
