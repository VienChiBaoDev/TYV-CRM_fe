import type { ColumnDef } from "@tanstack/react-table"

import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { formatDateTime } from "../format"
import { appointmentStatusColumn, patientColumn } from "../shared/columns"

export type UpcomingRow = AdvisorMyPatientsData["upcoming"]["items"][number]

/** Cột "Khách" lấy phần dư; giờ hẹn và trạng thái đặt px vừa nội dung. */
export const UPCOMING_COLUMNS: ColumnDef<UpcomingRow>[] = [
  {
    id: "scheduledAt",
    header: "Giờ hẹn",
    meta: { width: "112px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => formatDateTime(row.original.scheduledAt),
  },
  patientColumn("Khách"),
  appointmentStatusColumn({ width: "128px" }),
]
