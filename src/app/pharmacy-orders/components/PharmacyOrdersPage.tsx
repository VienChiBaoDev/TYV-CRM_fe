import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"

import { DataTable } from "@/components/data-table/data-table"
import { PageHeader } from "@/components/UiCustom/PageHeader"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { DEFAULT_LIMIT } from "@/types/pagination"
import {
  pharmacyOrderDetailQueryOptions,
  pharmacyOrderKeys,
  pharmacyOrderListQueryOptions,
} from "../queries/pharmacy-order-query"
import { createPharmacyOrderTableColumns } from "./pharmacy-order-table-columns"
import { PharmacyOrderDetailDialog } from "./PharmacyOrderDetailDialog"
import {
  PharmacyOrderFiltersBar,
  type PharmacyOrderFilters,
} from "./PharmacyOrderFiltersBar"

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
  const queryClient = useQueryClient()
  // Link từ dashboard: /pharmacy-orders?orderId=... mở thẳng phiếu
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    searchParams.get("orderId")
  )
  const { data: selected } = useQuery(
    pharmacyOrderDetailQueryOptions(selectedId ?? "")
  )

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

  const { data, isLoading } = useQuery(
    pharmacyOrderListQueryOptions(listParams)
  )
  const rows = data?.data ?? []
  const meta = data?.meta
  const rowOffset = (page - 1) * DEFAULT_LIMIT

  const columns = useMemo(
    () =>
      createPharmacyOrderTableColumns({
        rowOffset,
        onView: (order) => setSelectedId(order.id),
      }),
    [rowOffset]
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section className="flex min-h-0 flex-1 flex-col px-4 py-4 md:px-6">
        <PageHeader
          title="Đơn thuốc"
          description="Đơn đã báo từ lần khám — mỗi bài đi qua từng bước, mỗi bước cần người thực hiện và ảnh minh chứng"
        />
        <PharmacyOrderFiltersBar
          filters={draftFilters}
          onFiltersChange={setDraftFilters}
          onApply={() => {
            setAppliedFilters(draftFilters)
            setPage(1)
          }}
        />
        <div className="mt-2 min-h-0 flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={rows}
            loading={isLoading || !activeClinicId}
            classNameTable="!space-y-0 border-0 !p-0 shadow-none"
            pageIndex={page - 1}
            pageCount={Math.max(meta?.totalPages ?? 0, 1)}
            onPageChange={(next) => setPage(next + 1)}
          />
        </div>
      </section>

      <PharmacyOrderDetailDialog
        open={selectedId !== null}
        onOpenChange={(open) => {
          if (open) return
          setSelectedId(null)
          if (searchParams.has("orderId"))
            setSearchParams({}, { replace: true })
        }}
        order={selected ?? null}
        onUpdated={(order) =>
          queryClient.setQueryData(pharmacyOrderKeys.detail(order.id), order)
        }
      />
    </div>
  )
}
