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
  LIST_ROW_HEIGHT,
} from "../../components/ui/list-layout"
import { SectionCard } from "../../components/ui/SectionCard"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import { TABLE_HEAD_CLASS } from "../format"
import type { WidgetInput } from "../types"
import { CLINIC_UPCOMING_PAGE_SIZE } from "./clinic-layout"
import { QueryGate } from "./QueryGate"

/** Khung chờ của danh sách: tiêu đề bảng, 6 dòng và thanh đáy. */
const SKELETON_HEIGHT =
  LIST_HEAD_HEIGHT + CLINIC_UPCOMING_PAGE_SIZE * LIST_ROW_HEIGHT + 60

/**
 * "Khách sắp đến": khách còn ở bước "Đã đặt" hôm nay, giờ hẹn sớm nhất trước. 6 dòng đầu, đáy có link "Xem tất cả →"
 * sang trang Lịch hẹn (trang riêng đã có nên không chuyển trang ở đây); số khách ghi ở góc trái thanh đáy.
 */
export function UpcomingBody({ input }: { input: WidgetInput }) {
  const { todayStats, today } = input.clinic
  const paged = usePagedRows(todayStats.upcoming, CLINIC_UPCOMING_PAGE_SIZE)

  return (
    <SectionCard title="Khách sắp đến" className="h-full">
      <QueryGate state={today} height={SKELETON_HEIGHT}>
        <FixedList
          rows={CLINIC_UPCOMING_PAGE_SIZE}
          headHeight={LIST_HEAD_HEIGHT}
          minWidthClass="min-w-[520px]"
          empty={
            todayStats.upcoming.length === 0 ? "Không còn lịch chờ." : undefined
          }
          footer={
            <ListFooter
              paged={paged}
              linkTo={urlPaths.appointments}
              label="khách sắp đến"
            />
          }
        >
          <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className={cn(TABLE_HEAD_CLASS, "w-[72px]")}>
                  Giờ
                </TableHead>
                <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
                <TableHead className={cn(TABLE_HEAD_CLASS, "w-[28%]")}>
                  Bác sĩ
                </TableHead>
                <TableHead className={cn(TABLE_HEAD_CLASS, "w-[132px]")}>
                  Trạng thái
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.rows.map((a) => {
                const name = a.patient?.fullName ?? "—"
                const doctor = a.doctorName ?? "—"
                return (
                  <TableRow key={a.id} className={LIST_ROW_CLASS}>
                    <TableCell
                      className={cn(
                        LIST_CELL_CLASS,
                        "font-medium tabular-nums"
                      )}
                    >
                      {format(new Date(a.scheduledAt), "HH:mm")}
                    </TableCell>
                    <TableCell className={LIST_CELL_CLASS}>
                      <p className="truncate font-medium" title={name}>
                        {name}
                      </p>
                      {a.patient?.patientCode ? (
                        <p
                          className="truncate text-xs text-muted-foreground"
                          title={a.patient.patientCode}
                        >
                          {a.patient.patientCode}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className={LIST_CELL_CLASS}>
                      <p className="truncate" title={doctor}>
                        {doctor}
                      </p>
                    </TableCell>
                    <TableCell className={LIST_CELL_CLASS}>
                      <StatusBadge
                        label={APPOINTMENT_STATUS_LABELS[a.status]}
                        tone={APPOINTMENT_STATUS_TONE[a.status]}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </FixedList>
      </QueryGate>
    </SectionCard>
  )
}
