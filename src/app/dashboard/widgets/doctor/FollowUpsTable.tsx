import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { APPOINTMENT_LIST_PAGE_SIZE } from "./doctor-stats"
import { FOLLOW_UP_COLUMNS } from "./follow-ups-table-columns"

/** Bệnh nhân tới hạn tái khám mà chưa đặt lịch, quá hạn lâu nhất trước: 6 dòng mỗi trang, nút chuyển trang ở đáy. */
export function FollowUpsTable({
  followUps,
  resetKey,
}: {
  followUps: DoctorAppointmentsData["followUpsDue"]
  /** Tab đang mở: đổi tab thì về trang 1. */
  resetKey: string
}) {
  const { items, total } = followUps
  const paged = usePagedRows(items, APPOINTMENT_LIST_PAGE_SIZE, [resetKey])

  return (
    <FixedList
      rows={APPOINTMENT_LIST_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[540px]"
      empty={
        items.length === 0
          ? "Không có bệnh nhân nào tới hạn tái khám."
          : undefined
      }
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: items.length, total }}
          label="tái khám tới hạn"
        />
      }
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={FOLLOW_UP_COLUMNS}
        data={items}
        getRowId={(item) => item.patientId}
        pagination={paged.pagination}
      />
    </FixedList>
  )
}
