import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatPrice } from "@/app/treatment-services/utils/format-price"

import { MEDICINE_KIND_LABEL } from "../data/medicine-kinds"
import type { Medicine } from "../types/medicine"

// Chữ dài: cắt gọn, rê chuột để xem đủ
function renderLongText(value?: string) {
  const text = value?.trim()
  if (!text) return <span className="text-slate-400">—</span>
  return (
    <span className="block max-w-[200px] truncate text-slate-600" title={text}>
      {text}
    </span>
  )
}

function formatDoseRange(medicine: Medicine): string {
  const { minDose, maxDose } = medicine
  if (minDose == null && maxDose == null) return "—"
  return `${minDose ?? "?"} – ${maxDose ?? "?"} g`
}

interface MedicineTableColumnsOptions {
  rowOffset: number
  canEdit: boolean
  onEditMedicine: (medicine: Medicine) => void
  onDeleteMedicine: (medicine: Medicine) => void
}

export function createMedicineTableColumns({
  rowOffset,
  canEdit,
  onEditMedicine,
  onDeleteMedicine,
}: MedicineTableColumnsOptions): ColumnDef<Medicine>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-slate-500">{rowOffset + row.index + 1}</span>
      ),
    },
    {
      accessorKey: "name",
      header: "Tên vị thuốc",
      cell: ({ row }) => (
        <span className="font-medium text-slate-800">{row.original.name}</span>
      ),
    },
    {
      id: "scientificName",
      header: "Tên khoa học",
      cell: ({ row }) => (
        <span className="italic">
          {renderLongText(row.original.scientificName)}
        </span>
      ),
    },
    {
      id: "kind",
      header: "Phân loại kho",
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {MEDICINE_KIND_LABEL[row.original.kind]}
        </span>
      ),
    },
    {
      accessorKey: "unit",
      header: "Đơn vị",
    },
    {
      id: "unitPrice",
      header: "Giá / đơn vị",
      cell: ({ row }) => (
        <span className="font-medium text-slate-800">
          {formatPrice(row.original.unitPrice)} đ
        </span>
      ),
    },
    {
      accessorKey: "category",
      header: "Loại thuốc",
      cell: ({ row }) => (
        <span className="text-slate-500">
          {row.original.category?.trim() || "—"}
        </span>
      ),
    },
    {
      id: "natureFlavor",
      header: "Tính vị",
      cell: ({ row }) => renderLongText(row.original.natureFlavor),
    },
    {
      id: "meridians",
      header: "Quy kinh",
      cell: ({ row }) => renderLongText(row.original.meridians),
    },
    {
      id: "dose",
      header: "Liều (min – max)",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-slate-700">
          {formatDoseRange(row.original)}
        </span>
      ),
    },
    {
      id: "incompatibilities",
      header: "Tương kỵ",
      cell: ({ row }) => renderLongText(row.original.incompatibilities),
    },
    {
      id: "interactions",
      header: "Tương tác",
      cell: ({ row }) => renderLongText(row.original.interactions),
    },
    {
      id: "cautions",
      header: "Thận trọng",
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          {row.original.pregnancyCaution && (
            <span className="w-fit rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
              PNCT
            </span>
          )}
          {renderLongText(row.original.cautions)}
        </div>
      ),
    },
    {
      id: "preparation",
      header: "Bào chế",
      cell: ({ row }) => renderLongText(row.original.preparation),
    },
    ...(canEdit
      ? [
          {
            id: "actions",
            header: "Xử lý",
            cell: ({ row }) => (
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Sửa thuốc"
                  onClick={() => onEditMedicine(row.original)}
                  className="text-slate-500 hover:text-slate-800"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Xóa thuốc"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => onDeleteMedicine(row.original)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          } satisfies ColumnDef<Medicine>,
        ]
      : []),
  ]
}
