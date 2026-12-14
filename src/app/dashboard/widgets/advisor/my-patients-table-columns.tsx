import type { ColumnDef } from "@tanstack/react-table"

import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { StatusBadge } from "../../components/ui/StatusBadge"
import {
  followUpLabel,
  followUpTone,
  PHARMACY_STATUS_TONE,
} from "../../constants/status-colors"
import type { AdvisorPatientRow } from "../../types/dashboard"
import { formatDateTime, formatDayMonth } from "../format"
import { PatientCell } from "../shared/PatientCell"
import { PhoneLink } from "../shared/PhoneLink"
import { lastVisitText, visitedToday } from "./advisor-stats"
import { Dash, LabeledLine, PackagesDetail } from "./MyPatientCells"

/**
 * Cột bảng "Khách tôi đang chăm sóc": mỗi khách một dòng cố định 56px, đủ mọi thông tin của spec 5.5 ở mọi bề rộng từ 1280px,
 * nên ô phụ xếp hai dòng thay vì ẩn cột (bề rộng tối thiểu của bảng ở `my-patients-layout.ts`):
 * - Khách: tên, rồi "{mã} · {gói đầu} {còn}/{tổng}" và "+n gói" nếu có nhiều gói.
 * - Số điện thoại.
 * - Khám · hẹn: "Khám {ngày}" (hôm nay thì "Hôm nay · {bước}") và "Hẹn {giờ dd/MM}".
 * - Tái khám · thuốc: nhãn tái khám, rồi đơn thuốc gần nhất (nhãn trạng thái và ngày).
 *
 * Bốn cột chia theo % (tổng 100%), nên màn rộng thì mọi cột cùng nở, không cột nào để lại khoảng trống lớn. Thẻ ở 1280px rộng 598px:
 * SĐT 108px (vừa số quốc tế 12 ký tự), khám/hẹn 132px, tái khám/thuốc 153px (vừa dòng thuốc dài nhất, 129px) đều đủ chỗ,
 * còn cột khách khoảng 206px (vừa tên dài 184px).
 */
export const MY_PATIENT_COLUMNS: ColumnDef<AdvisorPatientRow>[] = [
  {
    id: "patient",
    header: "Khách · gói đang chạy",
    meta: { width: "34.5%" },
    cell: ({ row }) => (
      <PatientCell
        patientId={row.original.id}
        fullName={row.original.fullName}
        patientCode={row.original.patientCode}
        detail={<PackagesDetail packages={row.original.packages} />}
      />
    ),
  },
  {
    id: "phone",
    header: "Số điện thoại",
    meta: { width: "18%", cellClassName: "tabular-nums" },
    cell: ({ row }) => <PhoneLink phone={row.original.phone} />,
  },
  {
    id: "visits",
    header: "Khám · hẹn",
    meta: { width: "22%", cellClassName: "tabular-nums" },
    cell: ({ row }) => {
      const lastVisit = lastVisitText(row.original)
      const { nextAppointmentAt } = row.original
      return (
        <>
          {visitedToday(row.original) && lastVisit ? (
            <p className="truncate text-xs" title={lastVisit}>
              {lastVisit}
            </p>
          ) : (
            <LabeledLine label="Khám" value={lastVisit} />
          )}
          <LabeledLine
            label="Hẹn"
            value={nextAppointmentAt ? formatDateTime(nextAppointmentAt) : null}
          />
        </>
      )
    },
  },
  {
    id: "status",
    header: "Tái khám · thuốc",
    meta: { width: "25.5%" },
    cell: ({ row }) => {
      const { followUp, latestPharmacyOrder: order } = row.original
      return (
        <div className="flex flex-col items-start gap-0.5">
          {followUp ? (
            <StatusBadge
              label={followUpLabel(followUp.overdueDays)}
              tone={followUpTone(followUp.overdueDays)}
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
      )
    },
  },
]
