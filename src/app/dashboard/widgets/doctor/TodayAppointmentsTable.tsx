import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { urlPaths } from "@/constants/urlPaths"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import { APPOINTMENT_LIST_PAGE_SIZE, type DoctorTodayRow } from "./doctor-stats"
import { TODAY_APPOINTMENT_COLUMNS } from "./today-appointments-table-columns"

/**
 * Lịch hôm nay của bác sĩ, mọi trạng thái, theo giờ: 6 dòng đầu, đáy có link "Xem tất cả →" sang trang Lịch hẹn
 * (trang riêng đã có nên không chuyển trang ở đây).
 */
export function TodayAppointmentsTable({ rows }: { rows: DoctorTodayRow[] }) {
  const paged = usePagedRows(rows, APPOINTMENT_LIST_PAGE_SIZE)

  return (
    <FixedList
      rows={APPOINTMENT_LIST_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={rows.length === 0 ? "Hôm nay chưa có lịch khám." : undefined}
      footer={
        <ListFooter
          paged={paged}
          linkTo={urlPaths.appointments}
          label="lịch hôm nay"
        />
      }
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={TODAY_APPOINTMENT_COLUMNS}
        data={rows}
        getRowId={(row) => row.id}
        pagination={paged.pagination}
      />
    </FixedList>
  )
}
