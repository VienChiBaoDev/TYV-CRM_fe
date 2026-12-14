import type { ColumnDef } from "@tanstack/react-table"

import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { formatDateTime } from "../format"
import { PatientCell } from "../shared/PatientCell"

export type UpcomingRow = AdvisorMyPatientsData["upcoming"]["items"][number]

/** Cột "Khách" lấy phần dư; giờ hẹn và trạng thái đặt px vừa nội dung. */
export const UPCOMING_COLUMNS: ColumnDef<UpcomingRow>[] = [
  {
    id: "scheduledAt",
    header: "Giờ hẹn",
    meta: { width: "112px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => formatDateTime(row.original.scheduledAt),
  },
  {
    id: "patient",
    header: "Khách",
    cell: ({ row }) => (
      <PatientCell
        patientId={row.original.patientId}
        fullName={row.original.fullName}
        patientCode={row.original.patientCode}
      />
    ),
  },
  {
    id: "status",
    header: "Trạng thái",
    meta: { width: "128px" },
    cell: ({ row }) => (
      <StatusBadge
        label={APPOINTMENT_STATUS_LABELS[row.original.status]}
        tone={APPOINTMENT_STATUS_TONE[row.original.status]}
      />
    ),
  },
]
