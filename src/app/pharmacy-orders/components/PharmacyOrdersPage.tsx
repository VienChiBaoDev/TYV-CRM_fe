import { useQuery } from "@tanstack/react-query"
import { useMemo, useState } from "react"

import { DataTable } from "@/components/data-table/data-table"
import { PageHeader } from "@/components/UiCustom/PageHeader"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { pharmacyOrderListQueryOptions } from "../queries/pharmacy-order-query"
import { fetchPharmacyOrderById } from "../services/pharmacy-order-api"
import type { PharmacyOrderDetail, PharmacyOrderListItem } from "../services/pharmacy-order-api"
import {
  PharmacyOrderFiltersBar,
  type PharmacyOrderFilters,
} from "./PharmacyOrderFiltersBar"
import { createPharmacyOrderTableColumns } from "./pharmacy-order-table-columns"
import { PharmacyOrderDetailDialog } from "./PharmacyOrderDetailDialog"

const DEFAULT_FILTERS: PharmacyOrderFilters = {
  search: "",
  status: "ALL",
}

export function PharmacyOrdersPage() {
  const { activeClinicId } = useActiveClinic()
  const [page, setPage] = useState(1)
  const [draftFilters, setDraftFilters] =
    useState<PharmacyOrderFilters>(DEFAULT_FILTERS)
  const [appliedFilters, setAppliedFilters] =
    useState<PharmacyOrderFilters>(DEFAULT_FILTERS)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selected, setSelected] = useState<PharmacyOrderDetail | null>(null)

  const listParams = useMemo(
    () => ({
      clinicId: activeClinicId ?? "",
      page,
      limit: DEFAULT_LIMIT,
      search: appliedFilters.search.trim() || undefined,
      status:
        appliedFilters.status === "ALL" ? undefined : appliedFilters.status,
    }),
    [activeClinicId, page, appliedFilters]
  )

  const { data, isLoading } = useQuery(pharmacyOrderListQueryOptions(listParams))
  const rows = data?.data ?? []
  const meta = data?.meta
  const rowOffset = (page - 1) * DEFAULT_LIMIT

  const handleView = async (order: PharmacyOrderListItem) => {
    const detail = await fetchPharmacyOrderById(order.id)
    setSelected(detail)
    setDetailOpen(true)
  }

  const columns = useMemo(
    () =>
      createPharmacyOrderTableColumns({
        rowOffset,
        onView: (order) => {
          void handleView(order)
        },
      }),
    [rowOffset]
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section className="flex min-h-0 flex-1 flex-col px-4 py-4 md:px-6">
        <PageHeader
          title="Phiếu đóng gói thuốc"
          description="Đơn đã báo từ lần khám — dược sĩ cập nhật trạng thái đóng gói và gửi khách"
        />
        <PharmacyOrderFiltersBar
          filters={draftFilters}
          onFiltersChange={setDraftFilters}
          onApply={() => {
            setAppliedFilters(draftFilters)
            setPage(1)
          }}
        />
        <div className="mt-4 min-h-0 flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={rows}
            loading={isLoading || !activeClinicId}
            classNameTable="border-0 p-0 shadow-none"
            pageIndex={page - 1}
            pageCount={Math.max(meta?.totalPages ?? 0, 1)}
            onPageChange={(next) => setPage(next + 1)}
          />
        </div>
      </section>

      <PharmacyOrderDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        order={selected}
        onUpdated={setSelected}
      />
    </div>
  )
}