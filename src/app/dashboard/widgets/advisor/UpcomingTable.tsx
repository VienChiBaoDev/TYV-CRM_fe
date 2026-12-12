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
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { formatDateTime, TABLE_HEAD_CLASS } from "../format"
import { PatientCell } from "../shared/PatientCell"
import { ADVISOR_PAGE_SIZE } from "./advisor-stats"

/**
 * Lịch hẹn của khách tôi trong 7 ngày tới, sớm nhất trước: 6 dòng đầu, đáy có link "Xem tất cả →" sang trang Lịch hẹn
 * (trang riêng đã có nên không chuyển trang ở đây).
 */
export function UpcomingTable({
  upcoming,
}: {
  upcoming: AdvisorMyPatientsData["upcoming"]
}) {
  const { items, total } = upcoming
  const paged = usePagedRows(items, ADVISOR_PAGE_SIZE)

  return (
    <FixedList
      rows={ADVISOR_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[440px]"
      empty={
        items.length === 0
          ? "Không có lịch hẹn nào trong 7 ngày tới."
          : undefined
      }
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: items.length, total }}
          linkTo={urlPaths.appointments}
          label="lịch hẹn sắp tới của khách tôi"
        />
      }
    >
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[112px]")}>
              Giờ hẹn
            </TableHead>
            <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[128px]")}>
              Trạng thái
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paged.rows.map((item) => (
            <TableRow key={item.id} className={LIST_ROW_CLASS}>
              <TableCell
                className={cn(LIST_CELL_CLASS, "font-medium tabular-nums")}
              >
                {formatDateTime(item.scheduledAt)}
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                <PatientCell
                  patientId={item.patientId}
                  fullName={item.fullName}
                  patientCode={item.patientCode}
                />
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                <StatusBadge
                  label={APPOINTMENT_STATUS_LABELS[item.status]}
                  tone={APPOINTMENT_STATUS_TONE[item.status]}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </FixedList>
  )
}
