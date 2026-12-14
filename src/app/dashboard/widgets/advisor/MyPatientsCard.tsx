import { useQuery } from "@tanstack/react-query"
import { Search } from "lucide-react"
import { useState } from "react"

import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { Input } from "@/components/ui/input"
import { useDebounce } from "@/hooks/useDebounce"
import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import {
  LIST_HEAD_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { ListFooter } from "../../components/ui/ListFooter"
import { SectionCard } from "../../components/ui/SectionCard"
import { useServerPager } from "../../components/ui/use-server-pager"
import { advisorPatientsQueryOptions } from "../../queries/dashboard-query"
import type {
  AdvisorMyPatientsData,
  AdvisorPatientRow,
} from "../../types/dashboard"
import { ADVISOR_PAGE_SIZE } from "./advisor-stats"
import { MY_PATIENT_COLUMNS } from "./my-patients-table-columns"

/**
 * Bề rộng tối thiểu của bảng "Khách tôi đang chăm sóc" (cột ở `my-patients-table-columns.tsx`).
 * Bảng có 4 cột chia theo % và đủ mọi thông tin của spec 5.5 từ 1280px mà không ẩn cột nào và không cuộn ngang.
 * `MY_PATIENTS_MIN_WIDTH_CLASS` thấp hơn 598px (bề rộng thẻ ở 1280px) để vừa thẻ; điện thoại hẹp hơn thì bảng cuộn ngang trong thẻ.
 */
const MY_PATIENTS_MIN_WIDTH_CLASS = "min-w-[580px]"
const NO_PATIENTS: AdvisorPatientRow[] = []

/** Tìm khách trên server theo tên, mã hoặc số điện thoại, 6 dòng mỗi trang. */
export function MyPatientsCard({
  clinicId,
  patients,
}: {
  clinicId: string
  patients: AdvisorMyPatientsData["patients"]
}) {
  const [query, setQuery] = useState("")
  const search = useDebounce(query.trim(), 300)
  const [pagination, setPagination] = useState({ search, page: 1 })
  const page = pagination.search === search ? pagination.page : 1
  if (pagination.search !== search) setPagination({ search, page: 1 })

  const result = useQuery(
    advisorPatientsQueryOptions({
      clinicId,
      search,
      page,
      limit: ADVISOR_PAGE_SIZE,
    })
  )
  const rows = result.data?.data ?? NO_PATIENTS
  const meta = result.data?.meta
  const paged = useServerPager(
    page,
    ADVISOR_PAGE_SIZE,
    meta,
    (next) => setPagination({ search, page: next }),
    result.isPlaceholderData
  )
  const titleTotal = search
    ? result.isPlaceholderData
      ? undefined
      : meta?.total
    : patients.total
  const empty = result.isError
    ? "Không tải được danh sách khách."
    : result.isPending || (result.isPlaceholderData && rows.length === 0)
      ? "Đang tải danh sách khách…"
      : rows.length === 0
        ? search
          ? `Không có khách nào khớp với "${search}".`
          : "Chưa có khách nào được gán cho bạn."
        : undefined

  return (
    <SectionCard
      title={
        titleTotal === undefined
          ? "Khách tôi đang chăm sóc"
          : `Khách tôi đang chăm sóc (${titleTotal})`
      }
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
      <div
        aria-busy={result.isPlaceholderData}
        className={cn(
          "flex min-h-0 flex-1 flex-col transition-opacity",
          result.isPlaceholderData && "opacity-60"
        )}
      >
        <FixedList
          rows={ADVISOR_PAGE_SIZE}
          headHeight={LIST_HEAD_HEIGHT}
          minWidthClass={MY_PATIENTS_MIN_WIDTH_CLASS}
          empty={empty}
          footer={<ListFooter paged={paged} label="khách tôi đang chăm sóc" />}
        >
          <CompactDataTable
            {...LIST_TABLE_CLASSES}
            columns={MY_PATIENT_COLUMNS}
            data={rows}
            getRowId={(row) => row.id}
            rowCount={paged.total}
            pagination={{
              pageIndex: paged.page - 1,
              pageSize: ADVISOR_PAGE_SIZE,
            }}
          />
        </FixedList>
      </div>
    </SectionCard>
  )
}
