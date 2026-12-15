import type { ColumnDef } from "@tanstack/react-table"

import { formatSignedPrice } from "@/app/medical-records/utils/patient-payment-kind"
import { Badge } from "@/components/ui/badge"
import { formatDatetimeVi } from "@/lib/date-vi"
import { cn } from "@/lib/utils"
import type { RevenuePaymentRow } from "../types/revenue"

const METHOD_LABEL: Record<RevenuePaymentRow["paymentMethod"], string> = {
  CASH: "Tiền mặt",
  BANK_TRANSFER: "Chuyển khoản",
  CARD: "Quẹt thẻ",
}

export const revenuePaymentColumns: ColumnDef<RevenuePaymentRow>[] = [
  {
    id: "voucherCode",
    header: "Mã phiếu",
    cell: ({ row }) => (
      <span className="font-medium text-slate-700">{row.original.voucherCode}</span>
    ),
  },
  {
    id: "createdAt",
    header: "Ngày giờ",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-slate-600">
        {formatDatetimeVi(new Date(row.original.createdAt))}
      </span>
    ),
  },
  {
    id: "patient",
    header: "Khách hàng",
    cell: ({ row }) => (
      <div>
        <div className="font-medium text-slate-700">
          {row.original.patient.fullName}
          <span className="ml-1 text-xs font-normal text-slate-400">
            {row.original.patient.patientCode}
          </span>
        </div>
        <div className="text-xs text-slate-400">{row.original.patient.phone}</div>
      </div>
    ),
  },
  {
    id: "clinic",
    header: "Cơ sở",
    cell: ({ row }) => <span className="text-slate-600">{row.original.clinic.name}</span>,
  },
  {
    id: "type",
    header: "Loại",
    cell: ({ row }) =>
      row.original.type === "refund" ? (
        <Badge variant="destructive">Hoàn</Badge>
      ) : (
        <Badge variant="secondary">Thu</Badge>
      ),
  },
  {
    id: "paymentMethod",
    header: "Phương thức",
    cell: ({ row }) => (
      <div>
        <div className="text-slate-600">{METHOD_LABEL[row.original.paymentMethod]}</div>
        {row.original.bankAccount && (
          <div className="text-xs text-slate-400">
            {row.original.bankAccount.bankName} · {row.original.bankAccount.accountNumber}
          </div>
        )}
      </div>
    ),
  },
  {
    id: "processedBy",
    header: "Người thu",
    cell: ({ row }) => (
      <span className="text-slate-600">{row.original.processedBy.fullName}</span>
    ),
  },
  {
    id: "services",
    header: "Dịch vụ",
    cell: ({ row }) => {
      const services = row.original.services.join(", ")
      return (
        <span className="block max-w-[240px] truncate text-slate-600" title={services}>
          {services || "—"}
        </span>
      )
    },
  },
  {
    id: "totalAmount",
    header: () => <div className="text-right">Số tiền</div>,
    cell: ({ row }) => (
      <div
        className={cn(
          "text-right font-medium whitespace-nowrap tabular-nums",
          row.original.totalAmount < 0 ? "text-destructive" : "text-slate-700"
        )}
      >
        {formatSignedPrice(row.original.totalAmount)}
      </div>
    ),
  },
]
