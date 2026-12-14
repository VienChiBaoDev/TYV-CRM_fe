import type { ColumnDef } from "@tanstack/react-table"

import { StatusBadge } from "../../components/ui/StatusBadge"
import { followUpLabel, followUpTone } from "../../constants/status-colors"
import { formatDate } from "../format"
import { PatientCell } from "../shared/PatientCell"
import type { DoctorFollowUpRow } from "./doctor-stats"

/** Cột "Bệnh nhân" lấy phần dư; SĐT, ngày và nhãn đặt px vừa nội dung. */
export const FOLLOW_UP_COLUMNS: ColumnDef<DoctorFollowUpRow>[] = [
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
    id: "phone",
    header: "SĐT",
    meta: { width: "116px", cellClassName: "tabular-nums" },
    cell: ({ row }) => (
      <p className="truncate" title={row.original.phone}>
        {row.original.phone}
      </p>
    ),
  },
  {
    id: "dueDate",
    header: "Ngày tái khám",
    meta: { width: "112px", cellClassName: "tabular-nums" },
    cell: ({ row }) => formatDate(row.original.dueDate),
  },
  {
    id: "status",
    header: "Tình trạng",
    meta: { width: "150px" },
    cell: ({ row }) => (
      <StatusBadge
        label={followUpLabel(row.original.overdueDays)}
        tone={followUpTone(row.original.overdueDays)}
      />
    ),
  },
]
