import { Search } from "lucide-react"
import { useState } from "react"

import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { Input } from "@/components/ui/input"
import { FixedList } from "../../components/ui/FixedList"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { ListFooter } from "../../components/ui/ListFooter"
import { SectionCard } from "../../components/ui/SectionCard"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { ADVISOR_PAGE_SIZE, filterPatients } from "./advisor-stats"
import { MY_PATIENT_COLUMNS } from "./my-patients-table-columns"

/**
 * Bề rộng tối thiểu của bảng "Khách tôi đang chăm sóc" (cột ở `my-patients-table-columns.tsx`).
 * Bảng có 4 cột chia theo % và đủ mọi thông tin của spec 5.5 từ 1280px mà không ẩn cột nào và không cuộn ngang.
 * `MY_PATIENTS_MIN_WIDTH_CLASS` thấp hơn 598px (bề rộng thẻ ở 1280px) để vừa thẻ; điện thoại hẹp hơn thì bảng cuộn ngang trong thẻ.
 */
const MY_PATIENTS_MIN_WIDTH_CLASS = "min-w-[580px]"

/**
 * "Khách tôi đang chăm sóc": ô tìm theo tên, mã khách, SĐT rồi 6 dòng mỗi trang, nút chuyển trang ở đáy.
 * Tìm ngay trên các dòng đã tải (BE trả tối đa 100), không gọi lại API; gõ ô tìm thì về trang 1.
 * Ô tìm và khung luôn hiện, kể cả khi chưa có khách, để khung không đổi cỡ.
 */
export function MyPatientsCard({
  patients,
}: {
  patients: AdvisorMyPatientsData["patients"]
}) {
  const [query, setQuery] = useState("")
  const { items, total } = patients
  const rows = filterPatients(items, query)
  const paged = usePagedRows(rows, ADVISOR_PAGE_SIZE, [query])

  const empty =
    items.length === 0
      ? "Chưa có khách nào được gán cho bạn."
      : rows.length === 0
        ? `Không có khách nào khớp với "${query.trim()}".`
        : undefined

  return (
    <SectionCard
      title={`Khách tôi đang chăm sóc (${total})`}
      description="Xếp theo việc cần làm trước: quá hạn tái khám, tới hạn hôm nay, rồi lịch hẹn gần nhất"
    >
      <div className="relative mb-3 max-w-sm">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm theo tên, mã khách, số điện thoại"
          aria-label="Tìm khách theo tên, mã khách hoặc số điện thoại"
          className="h-10 pl-9"
        />
      </div>
      <FixedList
        rows={ADVISOR_PAGE_SIZE}
        headHeight={LIST_HEAD_HEIGHT}
        minWidthClass={MY_PATIENTS_MIN_WIDTH_CLASS}
        empty={empty}
        footer={
          <ListFooter
            paged={paged}
            capped={{ loaded: items.length, total }}
            label="khách tôi đang chăm sóc"
          />
        }
      >
        <CompactDataTable
          {...LIST_TABLE_CLASSES}
          columns={MY_PATIENT_COLUMNS}
          data={rows}
          getRowId={(row) => row.id}
          pagination={paged.pagination}
        />
      </FixedList>
    </SectionCard>
  )
}
