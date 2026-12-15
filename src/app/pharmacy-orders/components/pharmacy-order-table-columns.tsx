import type { ColumnDef } from "@tanstack/react-table"
import { Eye } from "lucide-react"

import { formatDatetimeVi } from "@/lib/date-vi"
import { Button } from "@/components/ui/button"
import { PHARMACY_STEP_LABEL } from "../constants/pharmacy-steps"
import { PharmacyOrderStatusBadge } from "./PharmacyOrderStatusBadge"
import type { PharmacyOrderListItem } from "../services/pharmacy-order-api"

interface PharmacyOrderTableColumnsOptions {
  rowOffset: number
  onView: (order: PharmacyOrderListItem) => void
}

export function createPharmacyOrderTableColumns({
  rowOffset,
  onView,
}: PharmacyOrderTableColumnsOptions): ColumnDef<PharmacyOrderListItem>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-slate-500">{rowOffset + row.index + 1}</span>
      ),
    },
    {
      id: "reportedAt",
      header: "Ngày báo",
      cell: ({ row }) => (
        <span className="text-slate-600">
          {formatDatetimeVi(row.original.reportedAt)}
        </span>
      ),
    },
    {
      id: "patient",
      header: "Khách hàng",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-700">
            {row.original.patientName}
          </div>
          <div className="text-xs text-slate-400">
            {row.original.patientCode}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "patientPhone",
      header: "SĐT",
    },
    {
      id: "visit",
      header: "Lần khám",
      cell: ({ row }) => (
        <div className="text-sm">
          <div className="font-medium text-slate-700">
            Lần {row.original.visitNumber}
          </div>
          <div className="text-xs text-slate-500">{row.original.visitTitle}</div>
        </div>
      ),
    },
    {
      id: "progress",
      header: "Tiến độ",
      cell: ({ row }) =>
        row.original.status === "CANCELLED" ? (
          <span className="text-xs text-slate-500">
            {row.original.prescriptionSummary}
          </span>
        ) : (
          <ul className="space-y-1 text-xs">
            {row.original.progress.map((item) => (
              <li key={item.itemId} className="flex flex-wrap items-center gap-1.5">
                <span className="max-w-[160px] truncate font-medium text-slate-700">
                  {item.formula}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">
                  {item.currentStep
                    ? PHARMACY_STEP_LABEL[item.currentStep]
                    : "Xong"}
                </span>
              </li>
            ))}
          </ul>
        ),
    },
    {
      id: "status",
      header: "Trạng thái",
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-1">
          <PharmacyOrderStatusBadge status={row.original.status} />
          {row.original.visitChangedAt &&
          row.original.status !== "CANCELLED" &&
          row.original.status !== "SHIPPED" ? (
            <span className="rounded-full border border-red-200 bg-red-50 px-2 text-[10px] font-semibold text-red-700">
              BS đã sửa đơn
            </span>
          ) : null}
          {row.original.status === "CANCELLED" && row.original.cancelReason ? (
            <span
              className="line-clamp-2 max-w-[180px] text-[11px] text-slate-500"
              title={row.original.cancelReason}
            >
              {row.original.cancelledByName
                ? `${row.original.cancelledByName}: `
                : ""}
              {row.original.cancelReason}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1"
          onClick={() => onView(row.original)}
        >
          <Eye className="h-3.5 w-3.5" />
          Chi tiết
        </Button>
      ),
    },
  ]
}