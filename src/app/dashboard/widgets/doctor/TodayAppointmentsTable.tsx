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
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_CELL_CLASS,
  LIST_HEAD_HEIGHT,
  LIST_ROW_CLASS,
} from "../../components/ui/list-layout"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import { TABLE_HEAD_CLASS } from "../format"
import { PatientCell } from "../shared/PatientCell"
import {
  APPOINTMENT_LIST_PAGE_SIZE,
  stageText,
  type DoctorTodayRow,
} from "./doctor-stats"

/**
 * Lịch hôm nay của bác sĩ, mọi trạng thái, theo giờ: 6 dòng đầu, đáy có link "Xem tất cả →" sang trang Lịch hẹn
 * (trang riêng đã có nên không chuyển trang ở đây).
 */
export function TodayAppointmentsTable({ rows }: { rows: DoctorTodayRow[] }) {
  const paged = usePagedRows(rows, APPOINTMENT_LIST_PAGE_SIZE)

  return (
    <FixedList
      rows={APPOINTMENT_LIST_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={rows.length === 0 ? "Hôm nay chưa có lịch khám." : undefined}
      footer={
        <ListFooter
          paged={paged}
          linkTo={urlPaths.appointments}
          label="lịch hôm nay"
        />
      }
    >
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[72px]")}>
              Giờ
            </TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Bệnh nhân</TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[132px]")}>
              Trạng thái
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[26%]")}>
              Đang ở bước
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paged.rows.map((row) => {
            const stage = stageText(row)
            return (
              <TableRow key={row.id} className={LIST_ROW_CLASS}>
                <TableCell
                  className={cn(LIST_CELL_CLASS, "font-medium tabular-nums")}
                >
                  {format(new Date(row.scheduledAt), "HH:mm")}
                </TableCell>
                <TableCell className={LIST_CELL_CLASS}>
                  <PatientCell
                    patientId={row.patientId}
                    fullName={row.fullName}
                    patientCode={row.patientCode}
                  />
                </TableCell>
                <TableCell className={LIST_CELL_CLASS}>
                  <StatusBadge
                    label={APPOINTMENT_STATUS_LABELS[row.status]}
                    tone={APPOINTMENT_STATUS_TONE[row.status]}
                  />
                </TableCell>
                <TableCell
                  className={cn(LIST_CELL_CLASS, "text-muted-foreground")}
                >
                  <p className="truncate" title={stage}>
                    {stage}
                  </p>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </FixedList>
  )
}
