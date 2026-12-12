import { format } from "date-fns"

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
import { TABLE_CELL_CLASS, TABLE_HEAD_CLASS } from "../format"
import { stageText, type DoctorTodayRow } from "./doctor-stats"

/** Lịch hôm nay của bác sĩ, mọi trạng thái, theo giờ. */
export function TodayAppointmentsTable({ rows }: { rows: DoctorTodayRow[] }) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Hôm nay chưa có lịch khám.
      </p>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className={TABLE_HEAD_CLASS}>Giờ</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Bệnh nhân</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Trạng thái</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Đang ở bước</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <ExpandableRows
          rows={rows}
          wrapToggle={(toggle) => (
            <TableRow>
              <TableCell colSpan={4} className={TABLE_CELL_CLASS}>
                {toggle}
              </TableCell>
            </TableRow>
          )}
          render={(row) => (
            <TableRow>
              <TableCell
                className={`${TABLE_CELL_CLASS} font-medium tabular-nums`}
              >
                {format(new Date(row.scheduledAt), "HH:mm")}
              </TableCell>
              <TableCell className={TABLE_CELL_CLASS}>
                <p className="font-medium">{row.fullName}</p>
                <p className="text-xs text-muted-foreground">
                  {row.patientCode}
                </p>
              </TableCell>
              <TableCell className={TABLE_CELL_CLASS}>
                <StatusBadge
                  label={APPOINTMENT_STATUS_LABELS[row.status]}
                  tone={APPOINTMENT_STATUS_TONE[row.status]}
                />
              </TableCell>
              <TableCell
                className={`${TABLE_CELL_CLASS} text-muted-foreground`}
              >
                {stageText(row)}
              </TableCell>
            </TableRow>
          )}
        />
      </TableBody>
    </Table>
  )
}
