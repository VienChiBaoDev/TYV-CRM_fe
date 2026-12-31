import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { useMemo, useState } from "react"

import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { PERMISSIONS } from "@/constants/permissions"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { stockTransfersQueryOptions } from "../queries/inventory-query"
import type { StockTransfer } from "../services/inventory-api"
import { CreateTransferDialog } from "./CreateTransferDialog"
import { StatusBadge } from "./StatusBadge"
import { TransferDetailDialog } from "./TransferDetailDialog"

export function TransferTab({ clinicId }: { clinicId: string }) {
  const canWrite = useCan(PERMISSIONS.INVENTORY_WRITE)
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { data, isLoading, isError } = useQuery(
    stockTransfersQueryOptions({
      clinicId,
      page,
      limit: DEFAULT_LIMIT,
    })
  )

  const columns = useMemo<ColumnDef<StockTransfer>[]>(
    () => [
      {
        id: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) =>
          formatDatetimeVi(new Date(row.original.createdAt)) || "—",
      },
      {
        id: "to",
        header: "Tủ đích",
        cell: ({ row }) => row.original.toLocation.name,
      },
      {
        id: "status",
        header: "Trạng thái",
        cell: ({ row }) =>
          row.original.status === "DRAFT" ? (
            <StatusBadge tone="warning">Nháp</StatusBadge>
          ) : (
            <StatusBadge tone="ok">Đã xuất</StatusBadge>
          ),
      },
      {
        id: "lines",
        header: "Số dòng",
        cell: ({ row }) => row.original.lines.length,
      },
      { accessorKey: "createdByName", header: "Người tạo" },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSelectedId(row.original.id)}
          >
            Xem
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-3">
      {canWrite ? (
        <div className="flex justify-end">
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            Tạo phiếu xuất kho
          </Button>
        </div>
      ) : null}
      {isError ? (
        <p className="text-sm text-red-600">Không tải được phiếu xuất kho.</p>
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
      <CreateTransferDialog
        clinicId={clinicId}
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(id) => setSelectedId(id)}
      />
      <TransferDetailDialog
        transferId={selectedId}
        open={selectedId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
      />
    </div>
  )
}
