import type { ColumnDef } from "@tanstack/react-table"

import { StatusBadge } from "../../components/ui/StatusBadge"
import { followUpLabel, followUpTone } from "../../constants/status-colors"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { formatDate, formatDateTime } from "../format"
import { CopyPhoneButton } from "../shared/CopyPhoneButton"
import { PatientCell } from "../shared/PatientCell"
import { PhoneLink } from "../shared/PhoneLink"

export type CallRow = AdvisorMyPatientsData["calls"]["items"][number]

/**
 * Cả năm cột đặt % (tổng 100) để chỗ dư ở màn rộng chia đều cho các cột, không dồn thành một khoảng trống lớn sau tên khách.
 * Tỉ lệ lấy từ bề rộng px đã đo ở 1280px (thẻ 598px: khách 142, SĐT 108, tái khám 136, lịch hẹn 96, nút 116), nên ở 1280px
 * mỗi cột vẫn đủ chỗ cho nội dung (SĐT quốc tế 12 ký tự, nhãn "Tới hạn hôm nay", nút "Sao chép") và bảng không cuộn ngang.
 * Cột "Tái khám" gộp ngày hẹn tái khám và nhãn tình trạng thành hai dòng để bảng vừa thẻ ở 1280px.
 */
export const CALL_COLUMNS: ColumnDef<CallRow>[] = [
  {
    id: "patient",
    header: "Khách",
    meta: { width: "23.8%" },
    cell: ({ row }) => (
      <PatientCell
        patientId={row.original.id}
        fullName={row.original.fullName}
        patientCode={row.original.patientCode}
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
    id: "followUp",
    header: "Tái khám",
    meta: { width: "22.7%" },
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="tabular-nums">{formatDate(row.original.dueDate)}</span>
        <StatusBadge
          label={followUpLabel(row.original.overdueDays)}
          tone={followUpTone(row.original.overdueDays)}
        />
      </div>
    ),
  },
  {
    id: "nextAppointment",
    header: "Lịch hẹn kế tiếp",
    meta: {
      width: "16%",
      cellClassName: "whitespace-normal text-muted-foreground tabular-nums",
    },
    cell: ({ row }) =>
      row.original.nextAppointmentAt
        ? formatDateTime(row.original.nextAppointmentAt)
        : "—",
  },
  {
    id: "copy",
    header: () => <span className="sr-only">Sao chép số điện thoại</span>,
    meta: { width: "19.5%", cellClassName: "text-right" },
    cell: ({ row }) => (
      <CopyPhoneButton
        phone={row.original.phone}
        fullName={row.original.fullName}
      />
    ),
  },
]
