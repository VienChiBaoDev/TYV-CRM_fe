import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { followUpLabel, followUpTone } from "../../constants/status-colors"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { formatDate, TABLE_HEAD_CLASS } from "../format"
import { PatientCell } from "../shared/PatientCell"
import { APPOINTMENT_LIST_PAGE_SIZE } from "./doctor-stats"

/** Bệnh nhân tới hạn tái khám mà chưa đặt lịch, quá hạn lâu nhất trước: 6 dòng mỗi trang, nút chuyển trang ở đáy. */
export function FollowUpsTable({
  followUps,
  resetKey,
}: {
  followUps: DoctorAppointmentsData["followUpsDue"]
  /** Tab đang mở: đổi tab thì về trang 1. */
  resetKey: string
}) {
  const { items, total } = followUps
  const paged = usePagedRows(items, APPOINTMENT_LIST_PAGE_SIZE, [resetKey])

  return (
    <FixedList
      rows={APPOINTMENT_LIST_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[540px]"
      empty={
        items.length === 0
          ? "Không có bệnh nhân nào tới hạn tái khám."
          : undefined
      }
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: items.length, total }}
          label="tái khám tới hạn"
        />
      }
    >
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD_CLASS}>Bệnh nhân</TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[116px]")}>
              SĐT
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[112px]")}>
              Ngày tái khám
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[150px]")}>
              Tình trạng
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paged.rows.map((item) => (
            <TableRow key={item.patientId} className={LIST_ROW_CLASS}>
              <TableCell className={LIST_CELL_CLASS}>
                <PatientCell
                  patientId={item.patientId}
                  fullName={item.fullName}
                  patientCode={item.patientCode}
                />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                <p className="truncate" title={item.phone}>
                  {item.phone}
                </p>
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                {formatDate(item.dueDate)}
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                <StatusBadge
                  label={followUpLabel(item.overdueDays)}
                  tone={followUpTone(item.overdueDays)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </FixedList>
  )
}
