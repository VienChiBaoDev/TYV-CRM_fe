import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import { DEFAULT_LIMIT, type PaginatedResponse } from "@/types/pagination"
import {
  REVENUE_PARAM_KEYS,
  type RevenueParams,
  type RevenuePaymentRow,
  type RevenueSummary,
} from "../types/revenue"

/** Gửi nguyên tham số cho BE; chỉ bỏ key rỗng và `clinicId=all` (mọi cơ sở được phép). */
function toRequestParams(params: RevenueParams): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of REVENUE_PARAM_KEYS) {
    const value = params[key]
    if (!value) continue
    if (key === "clinicId" && value === "all") continue
    out[key] = value
  }
  return out
}

export async function fetchRevenueSummary(
  params: RevenueParams
): Promise<RevenueSummary> {
  const { data } = await httpService.get<RevenueSummary>(
    API_PATHS.revenue.summary,
    { params: toRequestParams(params) }
  )
  return data
}

export async function fetchRevenuePayments(
  params: RevenueParams,
  page: number
): Promise<PaginatedResponse<RevenuePaymentRow>> {
  const { data } = await httpService.get<PaginatedResponse<RevenuePaymentRow>>(
    API_PATHS.revenue.payments,
    { params: { ...toRequestParams(params), page, limit: DEFAULT_LIMIT } }
  )
  return data
}

/** File .xlsx do BE dựng theo bộ lọc. */
export async function downloadRevenueExport(params: RevenueParams): Promise<Blob> {
  const { data } = await httpService.get<Blob>(API_PATHS.revenue.export, {
    params: toRequestParams(params),
    responseType: "blob",
  })
  return data
}
