import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import {
  LIST_CELL_CLASS,
  LIST_ROW_CLASS,
} from "../../components/ui/list-layout"
import { StatusBadge } from "../../components/ui/StatusBadge"
import {
  followUpLabel,
  followUpTone,
  PHARMACY_STATUS_TONE,
} from "../../constants/status-colors"
import type { AdvisorPatientRow } from "../../types/dashboard"
import { formatDateTime, formatDayMonth, TABLE_HEAD_CLASS } from "../format"
import { PatientCell } from "../shared/PatientCell"
import { PhoneLink } from "../shared/PhoneLink"
import { lastVisitText } from "./advisor-stats"

/**
 * Hai cột phụ chỉ hiện khi thẻ đủ rộng (thẻ ở 1280px chỉ rộng khoảng 600px, 7 cột không vừa mà không cuộn ngang):
 * "Đơn thuốc gần nhất" từ 1536px, "Gói đang chạy" từ 1800px (gói cũng đã có ở thẻ "Gói dịch vụ đang chạy" ngay trên).
 * Dưới 1280px thẻ chiếm cả hàng và bảng cuộn ngang trong thẻ nên hiện đủ 7 cột.
 */
const FROM_1536 = "hidden max-xl:table-cell 2xl:table-cell"
const FROM_1800 = "hidden max-xl:table-cell min-[1800px]:table-cell"

function Dash() {
  return <span className="text-muted-foreground">—</span>
}

/**
 * Bảng khách của tôi: mỗi khách một dòng cố định 56px, đủ lịch hẹn, tái khám, gói và đơn thuốc gần nhất.
 * Cột "Khách" không đặt độ rộng nên lấy phần dư; các cột còn lại đặt px vừa nội dung (ngày giờ, nhãn xếp hai dòng).
 * Bảng đặt trong `FixedList` của thẻ (nó giữ chỗ cho 6 dòng và bề rộng tối thiểu `MY_PATIENTS_MIN_WIDTH_CLASS`).
 */
export function MyPatientsTable({ rows }: { rows: AdvisorPatientRow[] }) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
          <TableHead className={cn(TABLE_HEAD_CLASS, "w-[108px]")}>
            Số điện thoại
          </TableHead>
          <TableHead className={cn(TABLE_HEAD_CLASS, "w-[104px]")}>
            Khám gần nhất
          </TableHead>
          <TableHead className={cn(TABLE_HEAD_CLASS, "w-[88px]")}>
            Hẹn kế tiếp
          </TableHead>
          <TableHead className={cn(TABLE_HEAD_CLASS, "w-[132px]")}>
            Tái khám
          </TableHead>
          <TableHead
            className={cn(
              TABLE_HEAD_CLASS,
              "w-[20%] min-[1900px]:w-[24%]",
              FROM_1800
            )}
          >
            Gói đang chạy
          </TableHead>
          <TableHead className={cn(TABLE_HEAD_CLASS, "w-[116px]", FROM_1536)}>
            Đơn thuốc gần nhất
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const lastVisit = lastVisitText(row)
          const packageLines = row.packages.map(
            (pkg) =>
              `${pkg.serviceName} ${pkg.remainingSessions}/${pkg.totalSessions}`
          )
          return (
            <TableRow key={row.id} className={LIST_ROW_CLASS}>
              <TableCell className={LIST_CELL_CLASS}>
                <PatientCell
                  patientId={row.id}
                  fullName={row.fullName}
                  patientCode={row.patientCode}
                />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                <PhoneLink phone={row.phone} />
              </TableCell>
              <TableCell
                className={cn(
                  LIST_CELL_CLASS,
                  "whitespace-normal tabular-nums"
                )}
              >
                {lastVisit ?? <Dash />}
              </TableCell>
              <TableCell
                className={cn(
                  LIST_CELL_CLASS,
                  "whitespace-normal tabular-nums"
                )}
              >
                {row.nextAppointmentAt ? (
                  formatDateTime(row.nextAppointmentAt)
                ) : (
                  <Dash />
                )}
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                {row.followUp ? (
                  <StatusBadge
                    label={followUpLabel(row.followUp.overdueDays)}
                    tone={followUpTone(row.followUp.overdueDays)}
                  />
                ) : (
                  <Dash />
                )}
              </TableCell>
              <TableCell
                className={cn(
                  LIST_CELL_CLASS,
                  "text-muted-foreground",
                  FROM_1800
                )}
              >
                {packageLines.length === 0 ? (
                  <Dash />
                ) : (
                  <div title={packageLines.join("\n")}>
                    <p className="truncate">{packageLines[0]}</p>
                    {packageLines.length > 1 ? (
                      <p className="truncate text-xs">
                        {packageLines.length === 2
                          ? packageLines[1]
                          : `+${packageLines.length - 1} gói khác`}
                      </p>
                    ) : null}
                  </div>
                )}
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, FROM_1536)}>
                {row.latestPharmacyOrder ? (
                  <div className="flex flex-col items-start gap-0.5">
                    <StatusBadge
                      label={
                        PHARMACY_ORDER_STATUS_LABEL[
                          row.latestPharmacyOrder.status
                        ]
                      }
                      tone={
                        PHARMACY_STATUS_TONE[row.latestPharmacyOrder.status]
                      }
                    />
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatDayMonth(row.latestPharmacyOrder.at)}
                    </span>
                  </div>
                ) : (
                  <Dash />
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
