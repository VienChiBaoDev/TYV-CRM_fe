import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { Search } from "lucide-react"
import { useState, type ReactNode } from "react"

import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatDatetimeVi, formatIsoDateToVi } from "@/lib/date-vi"
import { lotTraceQueryOptions } from "../queries/inventory-query"
import type {
  LotTrace,
  LotTraceRecipient,
  LotTraceTransfer,
  StockStatus,
} from "../services/inventory-api"
import { StatusBadge } from "./StatusBadge"

const formatNumber = (value: number) => value.toLocaleString("vi-VN")
const dash = (value: string | null) => value?.trim() || "—"

const STATUS: Record<
  StockStatus,
  { label: string; tone: "warning" | "danger" }
> = {
  EXPIRED: { label: "Hết hạn", tone: "danger" },
  EXPIRING: { label: "Sắp hết hạn", tone: "warning" },
  OUT_OF_STOCK: { label: "Hết hàng", tone: "danger" },
  LOW_STOCK: { label: "Sắp hết hàng", tone: "warning" },
}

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
  const facts: { label: string; value: ReactNode }[] = [
    { label: "Số lô", value: lot.lotNumber },
    { label: "Tên", value: lot.name },
    { label: "Vị trí", value: lot.locationName },
    { label: "Nhà cung cấp", value: dash(lot.supplier) },
    { label: "Xuất xứ", value: dash(lot.origin) },
    { label: "Số hoá đơn", value: dash(lot.invoiceNumber) },
    { label: "Ngày nhập", value: formatIsoDateToVi(lot.receivedAt) },
    {
      label: "HSD",
      value: lot.expiresAt ? formatIsoDateToVi(lot.expiresAt) : "không HSD",
    },
    {
      label: "Tồn kho",
      value: `${formatNumber(lot.remainingQuantity)} ${lot.unit}`,
    },
    {
      label: "Trạng thái",
      value:
        lot.statuses.length > 0 ? (
          <span className="flex flex-wrap gap-1">
            {lot.statuses.map((status) => (
              <StatusBadge key={status} tone={STATUS[status].tone}>
                {STATUS[status].label}
              </StatusBadge>
            ))}
          </span>
        ) : (
          "—"
        ),
    },
  ]
  return (
    <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-[11px] font-medium text-slate-500">
              {fact.label}
            </dt>
            <dd className="text-sm text-slate-800">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {/* Phiếu xuất kho. */}
      {lot.transfers.length > 0 ? (
        <ul className="space-y-1 text-sm text-slate-700">
          {lot.transfers.map((row: LotTraceTransfer) => (
            <li key={`${row.id}-${row.direction}`}>
              {row.direction === "OUT" ? "Xuất" : "Nhận"}{" "}
              {formatNumber(row.quantity)} {lot.unit}: {row.fromName} →{" "}
              {row.toName}
              {row.postedAt
                ? ` · ${formatDatetimeVi(new Date(row.postedAt))}`
                : ""}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Chưa có phiếu xuất kho 1.</p>
      )}
      <p className="text-xs text-slate-500">
        {lot.recipients.length} khách đã bốc từ lô này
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
/** Tra cứu lô theo số lô. */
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
