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
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import {
  formatDate,
  formatDateTime,
  TABLE_CELL_CLASS,
  TABLE_HEAD_CLASS,
} from "../format"
import { CallButton } from "./CallButton"
import { PatientNameLink } from "./PatientNameLink"
import { PhoneLink } from "./PhoneLink"

/** Khách tới hạn tái khám mà chưa đặt lịch, quá hạn lâu nhất trước, kèm nút gọi. */
export function CallsTable({
  calls,
}: {
  calls: AdvisorMyPatientsData["calls"]
}) {
  const { items, total } = calls
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Không có khách cần gọi.</p>
    )
  }

  return (
    <div className="space-y-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Số điện thoại</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Hẹn tái khám</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Tình trạng</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Lịch hẹn kế tiếp</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>
              <span className="sr-only">Gọi</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <ExpandableRows
            rows={items}
            wrapToggle={(toggle) => (
              <TableRow>
                <TableCell colSpan={6} className={TABLE_CELL_CLASS}>
                  {toggle}
                </TableCell>
              </TableRow>
            )}
            render={(item) => (
              <TableRow>
                <TableCell className={TABLE_CELL_CLASS}>
                  <p>
                    <PatientNameLink
                      patientId={item.id}
                      fullName={item.fullName}
                    />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.patientCode}
                  </p>
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                  <PhoneLink phone={item.phone} />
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
                <TableCell
                  className={`${TABLE_CELL_CLASS} text-muted-foreground tabular-nums`}
                >
                  {item.nextAppointmentAt
                    ? formatDateTime(item.nextAppointmentAt)
                    : "—"}
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} text-right`}>
                  <CallButton phone={item.phone} fullName={item.fullName} />
                </TableCell>
              </TableRow>
            )}
          />
        </TableBody>
      </Table>
      {total > items.length ? (
        <p className="text-xs text-muted-foreground">
          Đang hiện {items.length}/{total} khách
        </p>
      ) : null}
    </div>
  )
}
