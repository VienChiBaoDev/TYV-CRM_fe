import type { ColumnDef } from "@tanstack/react-table"

import { formatIsoDateToVi } from "@/lib/date-vi"
import { FollowUpBadge } from "../../components/ui/StatusBadge"
import { patientColumn, phoneColumn } from "../shared/columns"
import type { DoctorFollowUpRow } from "./doctor-stats"

/** Cột "Bệnh nhân" lấy phần dư; SĐT (link `tel:`), ngày và nhãn đặt px vừa nội dung. */
export const FOLLOW_UP_COLUMNS: ColumnDef<DoctorFollowUpRow>[] = [
  patientColumn("Bệnh nhân"),
  phoneColumn("SĐT", { width: "116px" }),
  {
    id: "dueDate",
    header: "Ngày tái khám",
    meta: { width: "112px", cellClassName: "tabular-nums" },
    cell: ({ row }) => formatIsoDateToVi(row.original.dueDate),
  },
  {
    id: "status",
    header: "Tình trạng",
    meta: { width: "150px" },
    cell: ({ row }) => <FollowUpBadge overdueDays={row.original.overdueDays} />,
  },
]
