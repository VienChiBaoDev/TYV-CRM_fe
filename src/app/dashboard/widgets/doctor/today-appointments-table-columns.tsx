import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"

import {
  appointmentStatusColumn,
  patientColumn,
  textColumn,
} from "../shared/columns"
import { stageText, type DoctorTodayRow } from "./doctor-stats"

/** Cột "Bệnh nhân" lấy phần dư; giờ và trạng thái đặt px vừa nội dung; "Đang ở bước" đặt % để cùng co dãn. */
export const TODAY_APPOINTMENT_COLUMNS: ColumnDef<DoctorTodayRow>[] = [
  {
    id: "time",
    header: "Giờ",
    meta: { width: "72px", cellClassName: "font-medium tabular-nums" },
    cell: ({ row }) => format(new Date(row.original.scheduledAt), "HH:mm"),
  },
  patientColumn("Bệnh nhân"),
  appointmentStatusColumn({ width: "132px" }),
  textColumn("stage", "Đang ở bước", stageText, {
    width: "26%",
    cellClassName: "text-muted-foreground",
  }),
]
