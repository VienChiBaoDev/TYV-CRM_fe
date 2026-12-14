import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"

import type { Appointment } from "@/app/appointments/services/appointmentService"
import { appointmentStatusColumn, textColumn } from "../shared/columns"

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
  textColumn("doctor", "Bác sĩ", (row) => row.doctorName ?? "—", {
    width: "30%",
  }),
  appointmentStatusColumn(),
]
