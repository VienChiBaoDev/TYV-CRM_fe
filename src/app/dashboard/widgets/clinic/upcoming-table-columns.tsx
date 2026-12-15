import type { ColumnDef } from "@tanstack/react-table"

import type { Appointment } from "@/app/appointments/services/appointmentService"
import { formatTimeVi } from "@/lib/date-vi"
import { PatientCell } from "../shared/PatientCell"
import { appointmentStatusColumn, textColumn } from "../shared/columns"

/**
 * Cả bốn cột chia theo bề rộng để chỗ dư ở màn rộng không dồn sau cột tên: Giờ 72px, Khách 35,5%, Bác sĩ 30%, Trạng thái lấy phần còn lại.
 * 35,5% là phần nhỏ nhất còn đủ cho tên mẫu dài nhất ("Smoke Demo Dương Thành Nam", 196px) không bị cắt ở 1280px (bảng 603px).
 * Cột "Khách" dùng `PatientCell` như các bảng khác; không dùng `patientColumn` vì `Appointment` để tên và mã trong `patient` (có thể vắng).
 */
export const UPCOMING_APPOINTMENT_COLUMNS: ColumnDef<Appointment>[] = [
  {
    id: "time",
    header: "Giờ",
    meta: { width: "72px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => formatTimeVi(row.original.scheduledAt),
  },
  {
    id: "patient",
    header: "Khách",
    meta: { width: "35.5%" },
    cell: ({ row }) => {
      const { patientId, patient } = row.original
      return patient ? (
        <PatientCell
          patientId={patientId}
          fullName={patient.fullName}
          patientCode={patient.patientCode}
        />
      ) : (
        "—"
      )
    },
  },
  textColumn("doctor", "Bác sĩ", (row) => row.doctorName ?? "—", {
    width: "30%",
  }),
  appointmentStatusColumn(),
]
