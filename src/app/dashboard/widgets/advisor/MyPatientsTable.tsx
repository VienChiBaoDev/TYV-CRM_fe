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
import { lastVisitText, visitedToday } from "./advisor-stats"
import { MY_PATIENTS_COLUMNS } from "./my-patients-layout"

function Dash() {
  return <span className="text-muted-foreground">—</span>
}

/**
 * Gói đang chạy, nối sau mã khách ở dòng hai của ô "Khách": gói đầu ("{dịch vụ} {còn}/{tổng}") rồi "+n gói" nếu còn gói khác.
 * Tên dịch vụ cắt "…" khi hẹp, còn số buổi và "+n gói" luôn hiện; `title` liệt kê mọi gói.
 */
function PackagesDetail({
  packages,
}: {
  packages: AdvisorPatientRow["packages"]
}) {
  const [first, ...others] = packages
  if (!first) return null
  return (
    <span
      className="flex min-w-0 flex-1 items-baseline gap-1"
      title={packages
        .map(
          (pkg) =>
            `${pkg.serviceName} ${pkg.remainingSessions}/${pkg.totalSessions}`
        )
        .join("\n")}
    >
      <span aria-hidden="true">·</span>
      <span className="truncate">{first.serviceName}</span>
      <span className="shrink-0 tabular-nums">
        {first.remainingSessions}/{first.totalSessions}
      </span>
      {others.length > 0 ? (
        <span className="shrink-0">+{others.length} gói</span>
      ) : null}
    </span>
  )
}

/** Một dòng của ô hai dòng: nhãn mờ rồi giá trị (hoặc "—" khi chưa có). */
function LabeledLine({
  label,
  value,
}: {
  label: string
  value: string | null
}) {
  return (
    <p className="truncate" title={value ? `${label} ${value}` : undefined}>
      <span className="text-muted-foreground">{label} </span>
      {value ?? <Dash />}
    </p>
  )
}

/**
 * Bảng khách của tôi: mỗi khách một dòng cố định 56px, đủ mọi thông tin của spec 5.5 ở mọi bề rộng từ 1280px,
 * nên ô phụ xếp hai dòng thay vì ẩn cột (bề rộng cột và `min-w` ở `my-patients-layout.ts`):
 * - Khách: tên, rồi "{mã} · {gói đầu} {còn}/{tổng}" và "+n gói" nếu có nhiều gói.
 * - Số điện thoại.
 * - Khám · hẹn: "Khám {ngày}" (hôm nay thì "Hôm nay · {bước}") và "Hẹn {giờ dd/MM}".
 * - Tái khám · thuốc: nhãn tái khám, rồi đơn thuốc gần nhất (nhãn trạng thái và ngày).
 */
export function MyPatientsTable({ rows }: { rows: AdvisorPatientRow[] }) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead
            className={cn(TABLE_HEAD_CLASS, MY_PATIENTS_COLUMNS.patient)}
          >
            Khách · gói đang chạy
          </TableHead>
          <TableHead
            className={cn(TABLE_HEAD_CLASS, MY_PATIENTS_COLUMNS.phone)}
          >
            Số điện thoại
          </TableHead>
          <TableHead
            className={cn(TABLE_HEAD_CLASS, MY_PATIENTS_COLUMNS.visits)}
          >
            Khám · hẹn
          </TableHead>
          <TableHead
            className={cn(TABLE_HEAD_CLASS, MY_PATIENTS_COLUMNS.status)}
          >
            Tái khám · thuốc
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const lastVisit = lastVisitText(row)
          const order = row.latestPharmacyOrder
          return (
            <TableRow key={row.id} className={LIST_ROW_CLASS}>
              <TableCell className={LIST_CELL_CLASS}>
                <PatientCell
                  patientId={row.id}
                  fullName={row.fullName}
                  patientCode={row.patientCode}
                  detail={<PackagesDetail packages={row.packages} />}
                />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                <PhoneLink phone={row.phone} />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                {visitedToday(row) && lastVisit ? (
                  <p className="truncate text-xs" title={lastVisit}>
                    {lastVisit}
                  </p>
                ) : (
                  <LabeledLine label="Khám" value={lastVisit} />
                )}
                <LabeledLine
                  label="Hẹn"
                  value={
                    row.nextAppointmentAt
                      ? formatDateTime(row.nextAppointmentAt)
                      : null
                  }
                />
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                <div className="flex flex-col items-start gap-0.5">
                  {row.followUp ? (
                    <StatusBadge
                      label={followUpLabel(row.followUp.overdueDays)}
                      tone={followUpTone(row.followUp.overdueDays)}
                    />
                  ) : (
                    <Dash />
                  )}
                  {order ? (
                    <div
                      className="flex max-w-full items-center gap-1"
                      title="Đơn thuốc gần nhất"
                    >
                      <span className="sr-only">Đơn thuốc gần nhất: </span>
                      <StatusBadge
                        label={PHARMACY_ORDER_STATUS_LABEL[order.status]}
                        tone={PHARMACY_STATUS_TONE[order.status]}
                      />
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatDayMonth(order.at)}
                      </span>
                    </div>
                  ) : (
                    <Dash />
                  )}
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
