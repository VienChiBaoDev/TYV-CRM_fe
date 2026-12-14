import type { ColumnDef } from "@tanstack/react-table"

import { FollowUpBadge } from "../../components/ui/StatusBadge"
import { formatDate } from "../format"
import { patientColumn, textColumn } from "../shared/columns"
import type { DoctorFollowUpRow } from "./doctor-stats"

/** Cột "Bệnh nhân" lấy phần dư; SĐT, ngày và nhãn đặt px vừa nội dung. */
export const FOLLOW_UP_COLUMNS: ColumnDef<DoctorFollowUpRow>[] = [
  patientColumn("Bệnh nhân"),
  textColumn("phone", "SĐT", (row) => row.phone, {
    width: "116px",
    cellClassName: "tabular-nums",
  }),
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
    cell: ({ row }) => <FollowUpBadge overdueDays={row.original.overdueDays} />,
  },
]
