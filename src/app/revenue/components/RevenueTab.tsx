import { useQuery } from "@tanstack/react-query"

import { useRevenueQueryParams } from "../hooks/use-revenue-query-params"
import {
  revenuePaymentsQueryOptions,
  revenueSummaryQueryOptions,
} from "../queries/revenue-query"
import { DataTable } from "@/components/data-table/data-table"
import { revenuePaymentColumns } from "./revenue-payment-table-columns"
import { RevenueByDayChart } from "./RevenueByDayChart"
import { RevenueErrorState } from "./RevenueErrorState"
import { RevenueExportButton } from "./RevenueExportButton"
import { RevenueFiltersBar } from "./RevenueFiltersBar"
import { RevenueSummaryCards } from "./RevenueSummaryCards"

export function RevenueTab() {
  const { params, page, ready, apply, reset, setPage } = useRevenueQueryParams()
  const pageNumber = Number(page) || 1
  const summaryQuery = useQuery(revenueSummaryQueryOptions(params, ready))
  const paymentsQuery = useQuery(
    revenuePaymentsQueryOptions(params, pageNumber, ready)
  )
  const error = summaryQuery.error ?? paymentsQuery.error

  const summary = summaryQuery.data
  return (
    <div className="flex flex-col gap-4">
      <RevenueFiltersBar
        key={JSON.stringify(params)}
        params={params}
        appliedRange={summary ? { from: summary.from, to: summary.to } : undefined}
        onApply={apply}
        onReset={reset}
        actions={<RevenueExportButton params={params} summary={summary} />}
      />
      {error ? (
        <RevenueErrorState
          error={error}
          onReset={reset}
          onRetry={() => {
            void summaryQuery.refetch()
            void paymentsQuery.refetch()
          }}
        />
      ) : (
        <>
          <RevenueSummaryCards summary={summary} loading={summaryQuery.isPending} />
          <RevenueByDayChart data={summary?.byDay} loading={summaryQuery.isPending} />
          <DataTable
            title="Danh sách phiếu"
            actions={
              paymentsQuery.data && (
                <span className="text-sm text-muted-foreground">
                  Tổng {paymentsQuery.data.meta.total.toLocaleString("vi-VN")} phiếu
                </span>
              )
            }
            columns={revenuePaymentColumns}
            data={paymentsQuery.data?.data ?? []}
            loading={paymentsQuery.isPending}
            pageIndex={pageNumber - 1}
            pageCount={Math.max(paymentsQuery.data?.meta.totalPages ?? 0, 1)}
            onPageChange={(index) => setPage(index + 1)}
          />
        </>
      )}
    </div>
  )
}
