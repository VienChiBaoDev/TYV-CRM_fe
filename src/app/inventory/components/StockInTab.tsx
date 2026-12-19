import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { Trash2 } from "lucide-react"
import { useMemo, useState } from "react"

import {
  MEDICINE_KIND_LABEL,
  type MedicineKind,
} from "@/app/medicines/data/medicine-kinds"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { PERMISSIONS } from "@/constants/permissions"
import { formatIsoDateToVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { useDeleteStockLotMutation } from "../hooks/use-inventory-mutations"
import { stockLotsQueryOptions } from "../queries/inventory-query"
import type { StockLot } from "../services/inventory-api"
import { StatusBadge } from "./StatusBadge"
import { StockInForm } from "./StockInForm"

const formatDate = (value: string | null) =>
  value ? formatIsoDateToVi(value) : "—"

function createColumns(
  onDelete: ((lot: StockLot) => void) | null
): ColumnDef<StockLot>[] {
  return [
    {
      id: "receivedAt",
      header: "Ngày nhập",
      cell: ({ row }) => formatDate(row.original.receivedAt),
    },
    {
      id: "name",
      header: "Tên",
      cell: ({ row }) => (
        <>
          <p className="font-medium text-slate-800">{row.original.name}</p>
          <p className="text-xs text-slate-500">
            {MEDICINE_KIND_LABEL[row.original.kind]}
          </p>
        </>
      ),
    },
    {
      id: "quantity",
      header: "Số lượng",
      cell: ({ row }) =>
        `${row.original.quantity.toLocaleString("vi-VN")} ${row.original.unit}`,
    },
    { accessorKey: "lotNumber", header: "Số lô" },
    {
      id: "manufacturedAt",
      header: "NSX",
      cell: ({ row }) => formatDate(row.original.manufacturedAt),
    },
    {
      id: "expiresAt",
      header: "HSD",
      cell: ({ row }) => formatDate(row.original.expiresAt),
    },
    {
      id: "supplier",
      header: "Nhà cung cấp",
      cell: ({ row }) => row.original.supplier ?? "—",
    },
    {
      id: "origin",
      header: "Xuất xứ",
      cell: ({ row }) => row.original.origin ?? "—",
    },
    {
      id: "invoiceNumber",
      header: "Số hoá đơn",
      cell: ({ row }) => row.original.invoiceNumber ?? "—",
    },
    {
      id: "inspection",
      header: "Kiểm nghiệm",
      cell: ({ row }) =>
        row.original.passedInspection ? (
          <StatusBadge tone="ok">Đạt</StatusBadge>
        ) : (
          <StatusBadge tone="danger">Không đạt</StatusBadge>
        ),
    },
    { accessorKey: "performedByName", header: "Người thực hiện" },
    ...(onDelete
      ? [
          {
            id: "actions",
            header: "",
            cell: ({ row }) =>
              row.original.canDelete ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Xoá lô ${row.original.lotNumber}`}
                  className="text-red-600 hover:text-red-700"
                  onClick={() => onDelete(row.original)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null,
          } satisfies ColumnDef<StockLot>,
        ]
      : []),
  ]
}

/** Đặt key theo cơ sở + phân loại để đổi là về trang 1 */
export function StockInTab({
  clinicId,
  kind,
  search,
  remaining,
}: {
  clinicId: string
  kind?: MedicineKind
  search?: string
  remaining?: "IN_STOCK" | "OUT_OF_STOCK"
}) {
  const canWrite = useCan(PERMISSIONS.INVENTORY_WRITE)
  const [page, setPage] = useState(1)
  const [lotToDelete, setLotToDelete] = useState<StockLot | null>(null)
  const deleteMutation = useDeleteStockLotMutation()
  const { data, isLoading, isError } = useQuery(
    stockLotsQueryOptions({
      clinicId,
      kind,
      search,
      remaining,
      page,
      limit: DEFAULT_LIMIT,
    })
  )
  const columns = useMemo(
    () => createColumns(canWrite ? setLotToDelete : null),
    [canWrite]
  )

  return (
    <div className="space-y-4">
      {canWrite ? <StockInForm clinicId={clinicId} kind={kind} /> : null}
      {isError ? (
        <p className="text-sm text-red-600">Không tải được danh sách nhập.</p>
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          loading={isLoading}
          classNameTable="!space-y-0 border-0 !p-0 shadow-none"
          pageIndex={page - 1}
          pageCount={Math.max(data?.meta.totalPages ?? 0, 1)}
          onPageChange={(next) => setPage(next + 1)}
        />
      )}
      <ConfirmDialog
        open={lotToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setLotToDelete(null)
        }}
        title="Xoá lô nhập"
        message={
          lotToDelete
            ? `Xoá lô "${lotToDelete.lotNumber}" của ${lotToDelete.name}? Tồn kho sẽ giảm ${lotToDelete.quantity.toLocaleString("vi-VN")} ${lotToDelete.unit}.`
            : ""
        }
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (!lotToDelete) return
          deleteMutation.mutate(lotToDelete.id, {
            onSuccess: () => setLotToDelete(null),
          })
        }}
      />
    </div>
  )
}
