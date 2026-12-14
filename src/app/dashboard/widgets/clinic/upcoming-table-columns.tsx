import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"

import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import type { Appointment } from "@/app/appointments/services/appointmentService"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"

/**
 * Cả bốn cột chia theo bề rộng để chỗ dư ở màn rộng không dồn sau cột tên: Giờ 72px, Khách 35,5%, Bác sĩ 30%, Trạng thái lấy phần còn lại.
 * 35,5% là phần nhỏ nhất còn đủ cho tên mẫu dài nhất ("Smoke Demo Dương Thành Nam", 196px) không bị cắt ở 1280px (bảng 603px).
 */
export const UPCOMING_APPOINTMENT_COLUMNS: ColumnDef<Appointment>[] = [
  {
    id: "time",
    header: "Giờ",
    meta: { width: "72px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => format(new Date(row.original.scheduledAt), "HH:mm"),
  },
  {
    id: "patient",
    header: "Khách",
    meta: { width: "35.5%" },
    cell: ({ row }) => {
      const name = row.original.patient?.fullName ?? "—"
      const code = row.original.patient?.patientCode
      return (
        <>
          <p className="truncate font-medium" title={name}>
            {name}
          </p>
          {code ? (
            <p className="truncate text-xs text-muted-foreground" title={code}>
              {code}
            </p>
          ) : null}
        </>
      )
    },
  },
  {
    id: "doctor",
    header: "Bác sĩ",
    meta: { width: "30%" },
    cell: ({ row }) => {
      const doctor = row.original.doctorName ?? "—"
      return (
        <p className="truncate" title={doctor}>
          {doctor}
        </p>
      )
    },
  },
  {
    id: "status",
    header: "Trạng thái",
    cell: ({ row }) => (
      <StatusBadge
        label={APPOINTMENT_STATUS_LABELS[row.original.status]}
        tone={APPOINTMENT_STATUS_TONE[row.original.status]}
      />
    ),
  },
]
