import type { ColumnDef } from "@tanstack/react-table"

import { formatTimeDayMonthVi } from "@/app/dashboard/widgets/format"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { appointmentStatusColumn, patientColumn } from "../shared/columns"

export type UpcomingRow = AdvisorMyPatientsData["upcoming"]["items"][number]

/** Cột "Khách" lấy phần dư; giờ hẹn và trạng thái đặt px vừa nội dung. */
export const UPCOMING_COLUMNS: ColumnDef<UpcomingRow>[] = [
  {
    id: "scheduledAt",
    header: "Giờ hẹn",
    meta: { width: "112px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => formatTimeDayMonthVi(row.original.scheduledAt),
  },
  patientColumn("Khách"),
  appointmentStatusColumn({ width: "128px" }),
]
