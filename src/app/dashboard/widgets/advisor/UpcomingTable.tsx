import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { urlPaths } from "@/constants/urlPaths"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { ADVISOR_PAGE_SIZE } from "./advisor-stats"
import { UPCOMING_COLUMNS } from "./upcoming-table-columns"

/**
 * Lịch hẹn của khách tôi trong 7 ngày tới, sớm nhất trước: 6 dòng đầu, đáy có link "Xem tất cả →" sang trang Lịch hẹn
 * (trang riêng đã có nên không chuyển trang ở đây).
 */
export function UpcomingTable({
  upcoming,
}: {
  upcoming: AdvisorMyPatientsData["upcoming"]
}) {
  const { items, total } = upcoming
  const paged = usePagedRows(items, ADVISOR_PAGE_SIZE)

  return (
    <FixedList
      rows={ADVISOR_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[440px]"
      empty={
        items.length === 0
          ? "Không có lịch hẹn nào trong 7 ngày tới."
          : undefined
      }
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: items.length, total }}
          linkTo={urlPaths.appointments}
          label="lịch hẹn sắp tới của khách tôi"
        />
      }
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={UPCOMING_COLUMNS}
        data={items}
        getRowId={(item) => item.id}
        pagination={paged.pagination}
      />
    </FixedList>
  )
}
