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
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { formatDate, formatDateTime, TABLE_HEAD_CLASS } from "../format"
import { CopyPhoneButton } from "../shared/CopyPhoneButton"
import { PatientCell } from "../shared/PatientCell"
import { PhoneLink } from "../shared/PhoneLink"
import { ADVISOR_PAGE_SIZE } from "./advisor-stats"

/**
 * Khách tới hạn tái khám (quá hạn hoặc tới hạn hôm nay), quá hạn lâu nhất trước, kèm lịch hẹn kế tiếp nếu đã có
 * và nút sao chép số điện thoại. 6 dòng mỗi trang, nút chuyển trang ở đáy; `resetKey` (tab đang mở) đổi thì về trang 1.
 * Cột "Tái khám" gộp ngày hẹn tái khám và nhãn tình trạng thành hai dòng để bảng vừa thẻ ở 1280px.
 */
export function CallsTable({
  calls,
  resetKey,
}: {
  calls: AdvisorMyPatientsData["calls"]
  resetKey: string
}) {
  const { items, total } = calls
  const paged = usePagedRows(items, ADVISOR_PAGE_SIZE, [resetKey])

  return (
    <FixedList
      rows={ADVISOR_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={items.length === 0 ? "Không có khách cần gọi." : undefined}
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: items.length, total }}
          label="khách cần gọi tái khám"
        />
      }
    >
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[108px]")}>
              Số điện thoại
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[136px]")}>
              Tái khám
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[16%]")}>
              Lịch hẹn kế tiếp
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[116px]")}>
              <span className="sr-only">Sao chép số điện thoại</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paged.rows.map((item) => (
            <TableRow key={item.id} className={LIST_ROW_CLASS}>
              <TableCell className={LIST_CELL_CLASS}>
                <PatientCell
                  patientId={item.id}
                  fullName={item.fullName}
                  patientCode={item.patientCode}
                />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                <PhoneLink phone={item.phone} />
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                <div className="flex flex-col items-start gap-0.5">
                  <span className="tabular-nums">
                    {formatDate(item.dueDate)}
                  </span>
                  <StatusBadge
                    label={followUpLabel(item.overdueDays)}
                    tone={followUpTone(item.overdueDays)}
                  />
                </div>
              </TableCell>
              <TableCell
                className={cn(
                  LIST_CELL_CLASS,
                  "whitespace-normal text-muted-foreground tabular-nums"
                )}
              >
                {item.nextAppointmentAt
                  ? formatDateTime(item.nextAppointmentAt)
                  : "—"}
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "text-right")}>
                <CopyPhoneButton phone={item.phone} fullName={item.fullName} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </FixedList>
  )
}
