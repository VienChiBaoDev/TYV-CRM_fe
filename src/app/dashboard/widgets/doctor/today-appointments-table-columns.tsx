import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"

import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import { PatientCell } from "../shared/PatientCell"
import { stageText, type DoctorTodayRow } from "./doctor-stats"

/** Cột "Bệnh nhân" lấy phần dư; giờ và trạng thái đặt px vừa nội dung; "Đang ở bước" đặt % để cùng co dãn. */
export const TODAY_APPOINTMENT_COLUMNS: ColumnDef<DoctorTodayRow>[] = [
  {
    id: "time",
    header: "Giờ",
    meta: { width: "72px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => format(new Date(row.original.scheduledAt), "HH:mm"),
  },
  {
    id: "patient",
    header: "Bệnh nhân",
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
    meta: { width: "132px" },
    cell: ({ row }) => (
      <StatusBadge
        label={APPOINTMENT_STATUS_LABELS[row.original.status]}
        tone={APPOINTMENT_STATUS_TONE[row.original.status]}
      />
    ),
  },
  {
    id: "stage",
    header: "Đang ở bước",
    meta: { width: "26%", cellClassName: "text-muted-foreground" },
    cell: ({ row }) => {
      const stage = stageText(row.original)
      return (
        <p className="truncate" title={stage}>
          {stage}
        </p>
      )
    },
  },
]
