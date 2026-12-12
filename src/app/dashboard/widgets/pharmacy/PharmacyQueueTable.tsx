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
import { useCan } from "@/lib/permissions"
import { ExpandableRows } from "../../components/ui/ExpandableRows"
import { SectionCard } from "../../components/ui/SectionCard"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { PHARMACY_STATUS_TONE } from "../../constants/status-colors"
import { useNow } from "../../hooks/use-now"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { formatDayMonth, TABLE_CELL_CLASS, TABLE_HEAD_CLASS } from "../format"
import { PharmacyOrderAction } from "./PharmacyOrderAction"

/** "Phiếu cần xử lý": hàng chờ của cơ sở, báo sớm nhất trước. Nút thao tác chỉ hiện khi có `pharmacy:fulfill`. */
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
  const columns = canFulfill ? 7 : 6

  return (
    <SectionCard
      title="Phiếu cần xử lý"
      description={
        total > items.length
          ? `Đang hiện ${items.length}/${total} phiếu, báo sớm nhất trước`
          : "Báo sớm nhất trước"
      }
      className={className}
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Không có phiếu thuốc nào đang chờ xử lý.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Lượt khám</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Bài thuốc</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Báo lúc</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Chờ</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Trạng thái</TableHead>
              {canFulfill ? (
                <TableHead className={TABLE_HEAD_CLASS}>Thao tác</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            <ExpandableRows
              rows={items}
              wrapToggle={(toggle) => (
                <TableRow>
                  <TableCell colSpan={columns} className={TABLE_CELL_CLASS}>
                    {toggle}
                  </TableCell>
                </TableRow>
              )}
              render={(order) => {
                const reportedAt = new Date(order.reportedAt)
                return (
                  <TableRow>
                    <TableCell
                      className={`${TABLE_CELL_CLASS} min-w-[130px] whitespace-normal`}
                    >
                      <p className="font-medium">{order.patientName}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.patientCode}
                      </p>
                    </TableCell>
                    <TableCell className={TABLE_CELL_CLASS}>
                      Lần {order.visitNumber} ·{" "}
                      {formatDayMonth(order.visitDate)}
                    </TableCell>
                    <TableCell
                      className={`${TABLE_CELL_CLASS} max-w-[150px] whitespace-normal`}
                    >
                      <p
                        className="line-clamp-2"
                        title={order.prescriptionSummary}
                      >
                        {order.prescriptionSummary}
                      </p>
                    </TableCell>
                    <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                      {format(reportedAt, "HH:mm")}
                    </TableCell>
                    <TableCell className={TABLE_CELL_CLASS}>
                      {formatDistanceStrict(reportedAt, now, { locale: vi })}
                    </TableCell>
                    <TableCell className={TABLE_CELL_CLASS}>
                      <StatusBadge
                        label={PHARMACY_ORDER_STATUS_LABEL[order.status]}
                        tone={PHARMACY_STATUS_TONE[order.status]}
                      />
                    </TableCell>
                    {canFulfill ? (
                      <TableCell className={TABLE_CELL_CLASS}>
                        <PharmacyOrderAction
                          id={order.id}
                          status={order.status}
                        />
                      </TableCell>
                    ) : null}
                  </TableRow>
                )
              }}
            />
          </TableBody>
        </Table>
      )}
    </SectionCard>
  )
}
