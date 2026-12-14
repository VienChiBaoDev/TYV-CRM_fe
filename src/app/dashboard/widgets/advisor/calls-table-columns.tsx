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
 * Bề rộng cột đổi theo cỡ màn hình (class ở `meta.headClassName`, vì style nội tuyến của `meta.width` không có breakpoint):
 * - Dưới `2xl` (1536px): SĐT 108px, Tái khám 136px, Lịch hẹn 16%, nút 116px, cột Khách lấy phần dư. Đây là bố cục đã kiểm ở 1280px
 *   (thẻ 598px, vừa khít, không cuộn ngang) và 1440px (thẻ 705px, cột Khách rộng 232px nên tên khách hiện đủ).
 * - Từ `2xl` trở lên: cả năm cột đặt % (tổng 100) để chỗ dư chia đều, không dồn thành khoảng trống lớn sau tên khách hay trước nút.
 *   Tỉ lệ tính từ thẻ 769px (viewport 1536px, ngưỡng thấp nhất của nhánh này): Khách 27% = 208px (đủ cho tên dài nhất,
 *   cần 200px), SĐT 21,5% = 165px, Tái khám 23,5% = 181px, Lịch hẹn 12,5% = 96px, nút 15,5% = 119px. Hai cột cuối đặt sát mức tối thiểu
 *   (Lịch hẹn 96px, nút 116px như ở 1280px) để khoảng trống trước nút không lớn hơn bố cục px cũ ở 1920px.
 * Cột "Tái khám" gộp ngày hẹn tái khám và nhãn tình trạng thành hai dòng để bảng vừa thẻ ở 1280px.
 */
export const CALL_COLUMNS: ColumnDef<CallRow>[] = [
  {
    id: "patient",
    header: "Khách",
    meta: { headClassName: "2xl:w-[27%]" },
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
    meta: {
      headClassName: "w-[108px] 2xl:w-[21.5%]",
      cellClassName: "tabular-nums",
    },
    cell: ({ row }) => <PhoneLink phone={row.original.phone} />,
  },
  {
    id: "followUp",
    header: "Tái khám",
    meta: { headClassName: "w-[136px] 2xl:w-[23.5%]" },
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
      headClassName: "w-[16%] 2xl:w-[12.5%]",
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
    meta: {
      headClassName: "w-[116px] 2xl:w-[15.5%]",
      cellClassName: "text-right",
    },
    cell: ({ row }) => (
      <CopyPhoneButton
        phone={row.original.phone}
        fullName={row.original.fullName}
      />
    ),
  },
]
