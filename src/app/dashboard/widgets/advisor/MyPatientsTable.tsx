import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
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
import {
  followUpLabel,
  followUpTone,
  PHARMACY_STATUS_TONE,
} from "../../constants/status-colors"
import type { AdvisorPatientRow } from "../../types/dashboard"
import {
  formatDateTime,
  formatDayMonth,
  TABLE_CELL_CLASS,
  TABLE_HEAD_CLASS,
} from "../format"
import { PatientNameLink } from "../shared/PatientNameLink"
import { PhoneLink } from "../shared/PhoneLink"
import { lastVisitText } from "./advisor-stats"

const COLUMN_COUNT = 7

function Dash() {
  return <span className="text-muted-foreground">—</span>
}

/** Bảng khách của tôi: mỗi khách một dòng, đủ lịch hẹn, tái khám, gói và đơn thuốc gần nhất. */
export function MyPatientsTable({ rows }: { rows: AdvisorPatientRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Số điện thoại</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Khám gần nhất</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Lịch hẹn kế tiếp</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Tái khám</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Gói đang chạy</TableHead>
          <TableHead className={TABLE_HEAD_CLASS}>Đơn thuốc gần nhất</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <ExpandableRows
          rows={rows}
          wrapToggle={(toggle) => (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} className={TABLE_CELL_CLASS}>
                {toggle}
              </TableCell>
            </TableRow>
          )}
          render={(row) => {
            const lastVisit = lastVisitText(row)
            return (
              <TableRow>
                <TableCell className={TABLE_CELL_CLASS}>
                  <p>
                    <PatientNameLink
                      patientId={row.id}
                      fullName={row.fullName}
                    />
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {row.patientCode}
                  </p>
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                  <PhoneLink phone={row.phone} />
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                  {lastVisit ?? <Dash />}
                </TableCell>
                <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                  {row.nextAppointmentAt ? (
                    formatDateTime(row.nextAppointmentAt)
                  ) : (
                    <Dash />
                  )}
                </TableCell>
                <TableCell className={TABLE_CELL_CLASS}>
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
                  className={`${TABLE_CELL_CLASS} text-muted-foreground`}
                >
                  {row.packages.length === 0 ? (
                    <Dash />
                  ) : (
                    row.packages.map((pkg, index) => (
                      <p key={`${pkg.serviceName}-${index}`}>
                        {pkg.serviceName}{" "}
                        <span className="tabular-nums">
                          {pkg.remainingSessions}/{pkg.totalSessions}
                        </span>
                      </p>
                    ))
                  )}
                </TableCell>
                <TableCell className={TABLE_CELL_CLASS}>
                  {row.latestPharmacyOrder ? (
                    <div className="flex items-center gap-2">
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
          }}
        />
      </TableBody>
    </Table>
  )
}
