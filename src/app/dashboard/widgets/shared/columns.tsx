import type { ColumnDef, ColumnMeta } from "@tanstack/react-table"
import type { ReactNode } from "react"

import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import type { AppointmentStatus } from "@/app/appointments/services/appointmentService"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import { CopyPhoneButton } from "./CopyPhoneButton"
import { PatientCell } from "./PatientCell"
import { PhoneLink } from "./PhoneLink"

/**
 * Cột dùng chung của các bảng dashboard (`*-table-columns.tsx`): mỗi hàm trả một `ColumnDef<Row>` cho đúng một kiểu cột lặp lại ở nhiều bảng.
 * Gọi ở mức module (hằng `ColumnDef<Row>[]`) hoặc trong `createXxxColumns` đã `useMemo`, không gọi trong thân component: mỗi lần gọi tạo hàm `cell` mới,
 * `flexRender` coi hàm đó là một component nên `columns` đổi tham chiếu thì mọi ô bị mount lại.
 * Tham số `meta` (`width`, `headClassName`, `cellClassName`) thay cho mặc định của cột, nên chữ tiêu đề và bề rộng do từng bảng quyết định.
 */

type Meta<T> = ColumnMeta<T, unknown>

/** Dòng của một khách: `patientId` khi dòng là lịch hẹn hoặc tái khám của khách, `id` khi dòng chính là khách. */
type PatientRow = {
  fullName: string
  patientCode: string
} & ({ patientId: string } | { id: string })

/** Cột "Khách" / "Bệnh nhân": `PatientCell` (tên bấm mở hồ sơ, mã bên dưới). `detail` (tuỳ chọn) nối sau mã khách. */
export function patientColumn<T extends PatientRow>(
  header: string,
  options: { meta?: Meta<T>; detail?: (row: T) => ReactNode } = {}
): ColumnDef<T> {
  return {
    id: "patient",
    header,
    meta: options.meta,
    cell: ({ row }) => {
      const patient: PatientRow = row.original
      return (
        <PatientCell
          patientId={"patientId" in patient ? patient.patientId : patient.id}
          fullName={patient.fullName}
          patientCode={patient.patientCode}
          detail={options.detail?.(row.original)}
        />
      )
    },
  }
}

/** Cột chữ một dòng, cắt bằng "…" khi hẹp và có `title` chứa chữ đầy đủ. `pick` lấy chữ từ dòng. */
export function textColumn<T>(
  id: string,
  header: string,
  pick: (row: T) => string,
  meta?: Meta<T>
): ColumnDef<T> {
  return {
    id,
    header,
    meta,
    cell: ({ row }) => {
      const text = pick(row.original)
      return (
        <p className="truncate" title={text}>
          {text}
        </p>
      )
    },
  }
}

/** Cột số điện thoại là link `tel:` (`PhoneLink`); mặc định số dùng chữ số đều nhau. */
export function phoneColumn<T extends { phone: string }>(
  header: string,
  meta?: Meta<T>
): ColumnDef<T> {
  return {
    id: "phone",
    header,
    meta: { cellClassName: "tabular-nums", ...meta },
    cell: ({ row }) => <PhoneLink phone={row.original.phone} />,
  }
}

/** Cột nút "Sao chép" số điện thoại, căn phải; tiêu đề chỉ có chữ cho trình đọc màn hình. */
export function copyPhoneColumn<T extends { phone: string; fullName: string }>(
  meta?: Meta<T>
): ColumnDef<T> {
  return {
    id: "copy",
    header: () => <span className="sr-only">Sao chép số điện thoại</span>,
    meta: { cellClassName: "text-right", ...meta },
    cell: ({ row }) => (
      <CopyPhoneButton
        phone={row.original.phone}
        fullName={row.original.fullName}
      />
    ),
  }
}

/** Cột "Trạng thái" của lịch hẹn: nhãn và màu theo `status`. */
export function appointmentStatusColumn<
  T extends { status: AppointmentStatus },
>(meta?: Meta<T>): ColumnDef<T> {
  return {
    id: "status",
    header: "Trạng thái",
    meta,
    cell: ({ row }) => (
      <StatusBadge
        label={APPOINTMENT_STATUS_LABELS[row.original.status]}
        tone={APPOINTMENT_STATUS_TONE[row.original.status]}
      />
    ),
  }
}
