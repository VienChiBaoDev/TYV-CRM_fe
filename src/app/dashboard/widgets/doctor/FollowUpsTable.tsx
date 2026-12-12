import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ExpandableRows } from "../../components/ui/ExpandableRows"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { followUpLabel, followUpTone } from "../../constants/status-colors"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { formatDate, TABLE_CELL_CLASS, TABLE_HEAD_CLASS } from "../format"

/** Bệnh nhân tới hạn tái khám mà chưa đặt lịch, quá hạn lâu nhất trước. */
export function FollowUpsTable({
  followUps,
}: {
  followUps: DoctorAppointmentsData["followUpsDue"]
}) {
  const { items, total } = followUps
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Không có bệnh nhân nào tới hạn tái khám.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD_CLASS}>Bệnh nhân</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>SĐT</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Ngày tái khám</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Tình trạng</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <ExpandableRows
            rows={items}
            wrapToggle={(toggle) => (
              <TableRow>
                <TableCell colSpan={4} className={TABLE_CELL_CLASS}>
                  {toggle}
                </TableCell>
              </TableRow>
            )}
            render={(item) => (
              <TableRow>
                <TableCell className={TABLE_CELL_CLASS}>
                  <p className="font-medium">{item.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.patientCode}
                  </p>
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                  {item.phone}
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                  {formatDate(item.dueDate)}
                </TableCell>
                <TableCell className={TABLE_CELL_CLASS}>
                  <StatusBadge
                    label={followUpLabel(item.overdueDays)}
                    tone={followUpTone(item.overdueDays)}
                  />
                </TableCell>
              </TableRow>
            )}
          />
        </TableBody>
      </Table>
      {total > items.length ? (
        <p className="text-xs text-muted-foreground">
          Đang hiện {items.length}/{total} bệnh nhân
        </p>
      ) : null}
    </div>
  )
}
