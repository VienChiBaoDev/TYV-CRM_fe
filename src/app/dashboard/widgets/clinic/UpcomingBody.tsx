import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { urlPaths } from "@/constants/urlPaths"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_ROW_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { SectionCard } from "../../components/ui/SectionCard"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { WidgetInput } from "../types"
import { QueryGate } from "./QueryGate"
import { UPCOMING_APPOINTMENT_COLUMNS } from "./upcoming-table-columns"

/** Số dòng của "Khách sắp đến" (spec dashboard 5.8). */
const CLINIC_UPCOMING_PAGE_SIZE = 6

/** Khung chờ của danh sách: tiêu đề bảng, 6 dòng và thanh đáy. */
const SKELETON_HEIGHT =
  LIST_HEAD_HEIGHT + CLINIC_UPCOMING_PAGE_SIZE * LIST_ROW_HEIGHT + 60

/**
 * "Khách sắp đến": khách còn ở bước "Đã đặt" hôm nay, giờ hẹn sớm nhất trước. 6 dòng đầu, đáy có link "Xem tất cả →"
 * sang trang Lịch hẹn (trang riêng đã có nên không chuyển trang ở đây); số khách ghi ở góc trái thanh đáy.
 */
export function UpcomingBody({ input }: { input: WidgetInput }) {
  const { todayStats, today } = input.clinic
  const paged = usePagedRows(todayStats.upcoming, CLINIC_UPCOMING_PAGE_SIZE)

  return (
    <SectionCard title="Khách sắp đến" className="h-full">
      <QueryGate state={today} height={SKELETON_HEIGHT}>
        <FixedList
          rows={CLINIC_UPCOMING_PAGE_SIZE}
          headHeight={LIST_HEAD_HEIGHT}
          minWidthClass="min-w-[520px]"
          empty={
            todayStats.upcoming.length === 0 ? "Không còn lịch chờ." : undefined
          }
          footer={
            <ListFooter
              paged={paged}
              linkTo={urlPaths.appointments}
              label="khách sắp đến"
            />
          }
        >
          <CompactDataTable
            {...LIST_TABLE_CLASSES}
            columns={UPCOMING_APPOINTMENT_COLUMNS}
            data={todayStats.upcoming}
            getRowId={(appointment) => appointment.id}
            pagination={paged.pagination}
          />
        </FixedList>
      </QueryGate>
    </SectionCard>
  )
}
