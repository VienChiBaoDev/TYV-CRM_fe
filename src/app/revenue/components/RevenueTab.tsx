import { useQuery } from "@tanstack/react-query"

import { useRevenueQueryParams } from "../hooks/use-revenue-query-params"
import {
  revenuePaymentsQueryOptions,
  revenueSummaryQueryOptions,
} from "../queries/revenue-query"
import { RevenueErrorState } from "./RevenueErrorState"

export function RevenueTab() {
  const { params, page, ready, reset } = useRevenueQueryParams()
  const pageNumber = Number(page) || 1
  const summaryQuery = useQuery(revenueSummaryQueryOptions(params, ready))
  const paymentsQuery = useQuery(
    revenuePaymentsQueryOptions(params, pageNumber, ready)
  )
  const error = summaryQuery.error ?? paymentsQuery.error

  if (error) {
    return (
      <RevenueErrorState
        error={error}
        onReset={reset}
        onRetry={() => {
          void summaryQuery.refetch()
          void paymentsQuery.refetch()
        }}
      />
    )
  }

  const summary = summaryQuery.data
  return (
    <div className="text-sm">
      {summary
        ? `${summary.from} – ${summary.to}: thực thu ${summary.netRevenue}, ${paymentsQuery.data?.meta.total ?? 0} phiếu`
        : "Đang tải..."}
    </div>
  )
}
