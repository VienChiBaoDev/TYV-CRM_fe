import type { ColumnDef } from "@tanstack/react-table"
import { isToday, parseISO } from "date-fns"

import { PharmacyOrderStatusBadge } from "@/app/pharmacy-orders/components/PharmacyOrderStatusBadge"
import { formatTimeVi } from "@/lib/date-vi"
import {
  formatDayMonthVi,
  formatTimeDayMonthVi,
} from "@/app/dashboard/widgets/format"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { PharmacyOrderAction } from "./PharmacyOrderAction"
import { WaitingTime } from "./WaitingTime"

export type PharmacyQueueRow = ClinicPharmacyData["queue"]["items"][number]

interface PharmacyQueueColumnsOptions {
  /** Có `pharmacy:fulfill`: cột "Trạng thái" thêm nút thao tác dưới nhãn (dòng cao 72px) và chữ sr-only "và thao tác". */
  canFulfill: boolean
}

/**
 * Cột "Phiếu cần xử lý". Cột "Khách" lấy phần dư; lượt khám, giờ báo, thời gian chờ và trạng thái đặt px vừa nội dung,
 * "Bài thuốc" đặt % để cùng co dãn. Nút thao tác nằm dưới nhãn trạng thái trong cùng một ô để bảng vừa thẻ ở 1280px
 * mà không phải cuộn ngang hay ẩn nút.
 * Tuỳ chọn chỉ gồm giá trị hiếm khi đổi, vì mỗi lần `columns` đổi tham chiếu thì mọi ô bị mount lại: thứ đổi theo thời gian
 * (đồng hồ của cột "Chờ") nằm trong ô `WaitingTime`, không truyền vào đây.
 */
export function createPharmacyQueueColumns({
  canFulfill,
}: PharmacyQueueColumnsOptions): ColumnDef<PharmacyQueueRow>[] {
  return [
    {
      id: "patient",
      header: "Khách",
      cell: ({ row }) => (
        <>
          <p className="truncate font-medium" title={row.original.patientName}>
            {row.original.patientName}
          </p>
          <p
            className="truncate text-xs text-muted-foreground"
            title={row.original.patientCode}
          >
            {row.original.patientCode}
          </p>
        </>
      ),
    },
    {
      id: "visit",
      header: "Lượt khám",
      meta: { width: "60px" },
      cell: ({ row }) => (
        <>
          <p>Lần {row.original.visitNumber}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatDayMonthVi(row.original.visitDate)}
          </p>
        </>
      ),
    },
    {
      id: "prescription",
      header: "Bài thuốc",
      meta: { width: "20%" },
      cell: ({ row }) => (
        <p
          className="line-clamp-2 whitespace-normal"
          title={row.original.prescriptionSummary}
        >
          {row.original.prescriptionSummary}
        </p>
      ),
    },
    {
      id: "reportedAt",
      header: "Báo lúc",
      meta: { width: "58px", cellClassName: "tabular-nums" },
      cell: ({ row }) => {
        const { reportedAt } = row.original
        return (
          <span title={formatTimeDayMonthVi(reportedAt)}>
            {isToday(parseISO(reportedAt))
              ? formatTimeVi(reportedAt)
              : formatDayMonthVi(reportedAt)}
          </span>
        )
      },
    },
    {
      id: "waiting",
      header: "Chờ",
      meta: { width: "68px" },
      cell: ({ row }) => <WaitingTime reportedAt={row.original.reportedAt} />,
    },
    {
      id: "status",
      header: () => (
        <>
          Trạng thái
          {canFulfill ? <span className="sr-only"> và thao tác</span> : null}
        </>
      ),
      meta: { width: "132px" },
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-1">
          <PharmacyOrderStatusBadge status={row.original.status} />
          {canFulfill ? (
            <PharmacyOrderAction
              id={row.original.id}
              status={row.original.status}
              patientName={row.original.patientName}
            />
          ) : null}
        </div>
      ),
    },
  ]
}
