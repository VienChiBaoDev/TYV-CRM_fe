import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { AssistantCheckInItem } from "../../types/dashboard"
import { CHECK_IN_PAGE_SIZE, emptyTabText } from "./assistant-stats"
import { CHECK_IN_COLUMNS } from "./check-ins-table-columns"

/**
 * Khách cần hỏi thăm của một tab: 6 dòng cố định mỗi trang, nút chuyển trang ở đáy, kèm nút sao chép số điện thoại.
 * `total` là số khách đầy đủ của tab (BE chỉ trả tối đa `loadedCount` khách đầu cho mọi tab); ít dòng hơn `total`
 * thì đáy ghi thêm "đã tải a/b". `resetKey` là tab đang mở: đổi tab thì về trang 1.
 */
export function CheckInsTable({
  rows,
  total,
  loadedCount,
  emptyText,
  resetKey,
}: {
  rows: AssistantCheckInItem[]
  total: number
  loadedCount: number
  emptyText: string
  resetKey: string
}) {
  const paged = usePagedRows(rows, CHECK_IN_PAGE_SIZE, [resetKey])

  return (
    <FixedList
      rows={CHECK_IN_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={
        rows.length === 0
          ? emptyTabText(emptyText, total, loadedCount)
          : undefined
      }
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: rows.length, total }}
          label="khách cần hỏi thăm"
        />
      }
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={CHECK_IN_COLUMNS}
        data={rows}
        getRowId={(item) => item.id}
        pagination={paged.pagination}
      />
    </FixedList>
  )
}
