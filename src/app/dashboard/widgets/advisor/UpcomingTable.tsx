import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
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
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { formatDateTime, TABLE_CELL_CLASS, TABLE_HEAD_CLASS } from "../format"

/** Lịch hẹn của khách tôi trong 7 ngày tới, sớm nhất trước. */
export function UpcomingTable({
  upcoming,
}: {
  upcoming: AdvisorMyPatientsData["upcoming"]
}) {
  const { items, total } = upcoming
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Không có lịch hẹn nào trong 7 ngày tới.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD_CLASS}>Giờ hẹn</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Trạng thái</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <ExpandableRows
            rows={items}
            wrapToggle={(toggle) => (
              <TableRow>
                <TableCell colSpan={3} className={TABLE_CELL_CLASS}>
                  {toggle}
                </TableCell>
              </TableRow>
            )}
            render={(item) => (
              <TableRow>
                <TableCell
                  className={`${TABLE_CELL_CLASS} font-medium tabular-nums`}
                >
                  {formatDateTime(item.scheduledAt)}
                </TableCell>
                <TableCell className={TABLE_CELL_CLASS}>
                  <p className="font-medium">{item.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.patientCode}
                  </p>
                </TableCell>
                <TableCell className={TABLE_CELL_CLASS}>
                  <StatusBadge
                    label={APPOINTMENT_STATUS_LABELS[item.status]}
                    tone={APPOINTMENT_STATUS_TONE[item.status]}
                  />
                </TableCell>
              </TableRow>
            )}
          />
        </TableBody>
      </Table>
      {total > items.length ? (
        <p className="text-xs text-muted-foreground">
          Đang hiện {items.length}/{total} lịch hẹn
        </p>
      ) : null}
    </div>
  )
}
