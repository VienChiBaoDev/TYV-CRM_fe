import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { useServerPager } from "../../components/ui/use-server-pager"
import { assistantCheckInsQueryOptions } from "../../queries/dashboard-query"
import type {
  AssistantCheckInItem,
  AssistantCheckInReason,
} from "../../types/dashboard"
import { CHECK_IN_PAGE_SIZE } from "./assistant-stats"
import { CHECK_IN_COLUMNS } from "./check-ins-table-columns"

const NO_CHECK_INS: AssistantCheckInItem[] = []

/** Khách cần hỏi thăm của một tab, 6 dòng mỗi trang từ server. */
export function CheckInsTable({
  clinicId,
  reason,
  emptyText,
}: {
  clinicId: string
  reason: AssistantCheckInReason
  emptyText: string
}) {
  const [page, setPage] = useState(1)
  const result = useQuery(
    assistantCheckInsQueryOptions({
      clinicId,
      reason,
      page,
      limit: CHECK_IN_PAGE_SIZE,
    })
  )
  const rows = result.data?.data ?? NO_CHECK_INS
  const paged = useServerPager(
    page,
    CHECK_IN_PAGE_SIZE,
    result.data?.meta,
    setPage,
    result.isPlaceholderData
  )
  const empty = result.isError
    ? "Không tải được danh sách khách cần hỏi thăm."
    : result.isPending
      ? "Đang tải danh sách khách…"
      : rows.length === 0
        ? emptyText
        : undefined

  return (
    <FixedList
      rows={CHECK_IN_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={empty}
      footer={<ListFooter paged={paged} label="khách cần hỏi thăm" />}
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={CHECK_IN_COLUMNS}
        data={rows}
        getRowId={(item) => item.id}
        rowCount={paged.total}
        pagination={{ pageIndex: paged.page - 1, pageSize: CHECK_IN_PAGE_SIZE }}
      />
    </FixedList>
  )
}
