import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { ADVISOR_PAGE_SIZE } from "./advisor-stats"
import { CALL_COLUMNS } from "./calls-table-columns"

/**
 * Khách tới hạn tái khám (quá hạn hoặc tới hạn hôm nay), quá hạn lâu nhất trước, kèm lịch hẹn kế tiếp nếu đã có
 * và nút sao chép số điện thoại. 6 dòng mỗi trang, nút chuyển trang ở đáy; `resetKey` (tab đang mở) đổi thì về trang 1.
 */
export function CallsTable({
  calls,
  resetKey,
}: {
  calls: AdvisorMyPatientsData["calls"]
  resetKey: string
}) {
  const { items, total } = calls
  const paged = usePagedRows(items, ADVISOR_PAGE_SIZE, [resetKey])

  return (
    <FixedList
      rows={ADVISOR_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={items.length === 0 ? "Không có khách cần gọi." : undefined}
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: items.length, total }}
          label="khách cần gọi tái khám"
        />
      }
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={CALL_COLUMNS}
        data={items}
        getRowId={(item) => item.id}
        pagination={paged.pagination}
      />
    </FixedList>
  )
}
