import type { ColumnDef } from "@tanstack/react-table"

import { StatusBadge } from "../../components/ui/StatusBadge"
import type { AssistantCheckInItem } from "../../types/dashboard"
import { copyPhoneColumn, patientColumn, phoneColumn } from "../shared/columns"
import { reasonTags } from "./assistant-stats"
import { CheckInDetail } from "./CheckInDetail"

/** Cột "Khách" lấy phần dư; SĐT, lý do và nút sao chép đặt px vừa nội dung; "Chi tiết" đặt % nhỏ để cùng co dãn. */
export const CHECK_IN_COLUMNS: ColumnDef<AssistantCheckInItem>[] = [
  patientColumn("Khách"),
  phoneColumn("Số điện thoại", { width: "108px" }),
  {
    id: "reasons",
    header: "Lý do",
    meta: { width: "132px" },
    cell: ({ row }) => (
      // Hai lý do xếp dọc (2 × 22px + 2px) vẫn vừa trong dòng 56px.
      <div className="flex flex-col items-start gap-0.5">
        {reasonTags(row.original).map((tag) => (
          <StatusBadge key={tag.label} label={tag.label} tone={tag.tone} />
        ))}
      </div>
    ),
  },
  {
    id: "detail",
    header: "Chi tiết",
    meta: {
      width: "20%",
      cellClassName: "whitespace-normal text-muted-foreground tabular-nums",
    },
    cell: ({ row }) => <CheckInDetail item={row.original} />,
  },
  copyPhoneColumn({ width: "116px" }),
]
