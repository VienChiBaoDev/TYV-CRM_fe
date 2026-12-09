import type { ColumnDef } from "@tanstack/react-table"
import { Eye } from "lucide-react"

import { formatDatetimeVi } from "@/lib/date-vi"
import { Button } from "@/components/ui/button"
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
      accessorKey: "prescriptionSummary",
      header: "Đơn thuốc",
      cell: ({ row }) => (
        <span className="line-clamp-2 max-w-[220px] text-xs text-slate-600">
          {row.original.prescriptionSummary}
        </span>
      ),
    },
    {
      id: "status",
      header: "Trạng thái",
      cell: ({ row }) => (
        <PharmacyOrderStatusBadge status={row.original.status} />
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