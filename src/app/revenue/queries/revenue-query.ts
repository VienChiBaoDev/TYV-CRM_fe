import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import {
  fetchRevenuePayments,
  fetchRevenueSummary,
} from "../services/revenue-api"
import type { RevenueParams } from "../types/revenue"

export const revenueKeys = {
  all: ["revenue"] as const,
  summary: (params: RevenueParams) =>
    [...revenueKeys.all, "summary", params] as const,
  payments: (params: RevenueParams, page: number) =>
    [...revenueKeys.all, "payments", params, page] as const,
}

export function revenueSummaryQueryOptions(params: RevenueParams, enabled = true) {
  return queryOptions({
    queryKey: revenueKeys.summary(params),
    queryFn: () => fetchRevenueSummary(params),
    enabled,
  })
}

export function revenuePaymentsQueryOptions(
  params: RevenueParams,
  page: number,
  enabled = true
) {
  return queryOptions({
    queryKey: revenueKeys.payments(params, page),
    queryFn: () => fetchRevenuePayments(params, page),
    enabled,
    placeholderData: keepPreviousData,
  })
}
