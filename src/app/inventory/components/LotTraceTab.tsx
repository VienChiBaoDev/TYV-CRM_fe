import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { Search } from "lucide-react"
import { useState } from "react"

import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatDatetimeVi, formatIsoDateToVi } from "@/lib/date-vi"
import { lotTraceQueryOptions } from "../queries/inventory-query"
import type { LotTrace, LotTraceRecipient } from "../services/inventory-api"

const formatNumber = (value: number) => value.toLocaleString("vi-VN")

const columns: ColumnDef<LotTraceRecipient>[] = [
  { accessorKey: "patientCode", header: "Mã KH" },
  { accessorKey: "fullName", header: "Tên" },
  { accessorKey: "phone", header: "SĐT" },
  {
    id: "packedAt",
    header: "Ngày bốc",
    cell: ({ row }) => formatDatetimeVi(row.original.packedAt),
  },
  { accessorKey: "medicineName", header: "Vị" },
  { accessorKey: "formula", header: "Bài" },
  {
    id: "quantity",
    header: "Số lượng",
    cell: ({ row }) =>
      `${formatNumber(row.original.quantity)} ${row.original.unit}`,
  },
  {
    id: "orderStatus",
    header: "Phiếu",
    cell: ({ row }) => PHARMACY_ORDER_STATUS_LABEL[row.original.orderStatus],
  },
]

function LotBlock({ lot }: { lot: LotTrace }) {
  return (
    <section className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-800">
        {lot.name} · {lot.lotNumber}
      </h3>
      <p className="text-xs text-slate-600">
        HSD {lot.expiresAt ? formatIsoDateToVi(lot.expiresAt) : "không HSD"} ·
        còn {formatNumber(lot.remainingQuantity)} {lot.unit} ·{" "}
        {lot.recipients.length} khách đã bốc
      </p>
      {lot.recipients.length === 0 ? (
        <p className="text-sm text-slate-500">Lô này chưa bốc cho khách nào.</p>
      ) : (
        <DataTable
          columns={columns}
          data={lot.recipients}
          classNameTable="!space-y-0 border-0 !p-0 shadow-none"
        />
      )}
    </section>
  )
}

export function LotTraceTab({ clinicId }: { clinicId: string }) {
  const [draft, setDraft] = useState("")
  const [lotNumber, setLotNumber] = useState("")
  const { data, isLoading, isError, error, isFetching } = useQuery(
    lotTraceQueryOptions(clinicId, lotNumber)
  )
  const missing =
    isError &&
    (error as { response?: { status?: number } }).response?.status === 404

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setLotNumber(draft.trim())
        }}
      >
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Nhập số lô"
            className="h-8 bg-white pl-8 text-sm"
          />
        </div>
        <Button type="submit" size="sm" disabled={isFetching}>
          Lọc
        </Button>
      </form>

      {!lotNumber ? (
        <p className="text-sm text-slate-500">
          Nhập số lô để xem khách đã nhận thuốc từ lô đó.
        </p>
      ) : isLoading ? (
        <p className="text-sm text-slate-500">Đang tìm...</p>
      ) : missing ? (
        <p className="text-sm text-red-600">Không có lô này trong kho cơ sở.</p>
      ) : isError ? (
        <p className="text-sm text-red-600">Không tải được truy xuất.</p>
      ) : (
        <div className="space-y-4">
          {(data ?? []).map((lot) => (
            <LotBlock key={lot.lotId} lot={lot} />
          ))}
        </div>
      )}
    </div>
  )
}
