import { format, formatDistanceStrict } from "date-fns"
import { vi } from "date-fns/locale"

import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import { useCan } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_CELL_CLASS,
  LIST_HEAD_HEIGHT,
  LIST_ROW_CLASS,
  LIST_ROW_HEIGHT,
} from "../../components/ui/list-layout"
import { SectionCard } from "../../components/ui/SectionCard"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import { PHARMACY_STATUS_TONE } from "../../constants/status-colors"
import { useNow } from "../../hooks/use-now"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { formatDayMonth, TABLE_HEAD_CLASS } from "../format"
import { PharmacyOrderAction } from "./PharmacyOrderAction"
import {
  QUEUE_PAGE_SIZE,
  QUEUE_ROW_CLASS_WITH_ACTION,
  QUEUE_ROW_HEIGHT_WITH_ACTION,
} from "./pharmacy-layout"

/**
 * "Phiếu cần xử lý": hàng chờ của cơ sở, báo sớm nhất trước. 6 dòng đầu, đáy có link "Xem tất cả →" sang trang Phiếu đóng gói
 * thuốc (trang riêng đã có nên không chuyển trang ở đây), kèm "đã tải a/b" khi BE cắt danh sách.
 * Nút thao tác chỉ hiện khi có `pharmacy:fulfill`; nó nằm dưới nhãn trạng thái trong cùng một ô (dòng cao 72px) để bảng vừa thẻ
 * ở 1280px mà không phải cuộn ngang hay ẩn nút.
 */
export function PharmacyQueueTable({
  queue,
  className,
}: {
  queue: ClinicPharmacyData["queue"]
  className?: string
}) {
  const canFulfill = useCan(PERMISSIONS.PHARMACY_FULFILL)
  const now = useNow()
  const { items, total } = queue
  const paged = usePagedRows(items, QUEUE_PAGE_SIZE)

  return (
    <SectionCard
      title="Phiếu cần xử lý"
      description="Báo sớm nhất trước"
      className={className}
    >
      <FixedList
        rows={QUEUE_PAGE_SIZE}
        rowHeight={canFulfill ? QUEUE_ROW_HEIGHT_WITH_ACTION : LIST_ROW_HEIGHT}
        headHeight={LIST_HEAD_HEIGHT}
        minWidthClass="min-w-[540px]"
        empty={
          items.length === 0
            ? "Không có phiếu thuốc nào đang chờ xử lý."
            : undefined
        }
        footer={
          <ListFooter
            paged={paged}
            capped={{ loaded: items.length, total }}
            linkTo={urlPaths.pharmacyOrders}
            label="phiếu cần xử lý"
          />
        }
      >
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
              <TableHead className={cn(TABLE_HEAD_CLASS, "w-[60px]")}>
                Lượt khám
              </TableHead>
              <TableHead className={cn(TABLE_HEAD_CLASS, "w-[20%]")}>
                Bài thuốc
              </TableHead>
              <TableHead className={cn(TABLE_HEAD_CLASS, "w-[58px]")}>
                Báo lúc
              </TableHead>
              <TableHead className={cn(TABLE_HEAD_CLASS, "w-[68px]")}>
                Chờ
              </TableHead>
              <TableHead className={cn(TABLE_HEAD_CLASS, "w-[132px]")}>
                Trạng thái
                {canFulfill ? (
                  <span className="sr-only"> và thao tác</span>
                ) : null}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.rows.map((order) => {
              const reportedAt = new Date(order.reportedAt)
              return (
                <TableRow
                  key={order.id}
                  className={
                    canFulfill ? QUEUE_ROW_CLASS_WITH_ACTION : LIST_ROW_CLASS
                  }
                >
                  <TableCell className={LIST_CELL_CLASS}>
                    <p
                      className="truncate font-medium"
                      title={order.patientName}
                    >
                      {order.patientName}
                    </p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      title={order.patientCode}
                    >
                      {order.patientCode}
                    </p>
                  </TableCell>
                  <TableCell className={LIST_CELL_CLASS}>
                    <p>Lần {order.visitNumber}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {formatDayMonth(order.visitDate)}
                    </p>
                  </TableCell>
                  <TableCell className={LIST_CELL_CLASS}>
                    <p
                      className="line-clamp-2 whitespace-normal"
                      title={order.prescriptionSummary}
                    >
                      {order.prescriptionSummary}
                    </p>
                  </TableCell>
                  <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                    {format(reportedAt, "HH:mm")}
                  </TableCell>
                  <TableCell className={LIST_CELL_CLASS}>
                    {formatDistanceStrict(reportedAt, now, { locale: vi })}
                  </TableCell>
                  <TableCell className={LIST_CELL_CLASS}>
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge
                        label={PHARMACY_ORDER_STATUS_LABEL[order.status]}
                        tone={PHARMACY_STATUS_TONE[order.status]}
                      />
                      {canFulfill ? (
                        <PharmacyOrderAction
                          id={order.id}
                          status={order.status}
                          patientName={order.patientName}
                        />
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </FixedList>
    </SectionCard>
  )
}
