import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { fetchMyDashboard } from "../services/dashboard-api"
import type { DashboardPeriod } from "../types/dashboard"

export const dashboardKeys = {
  all: ["dashboard"] as const,
  me: (clinicId: string, period: DashboardPeriod) =>
    [...dashboardKeys.all, "me", clinicId, period] as const,
}

/**
 * Giữ dữ liệu kỳ cũ khi đổi kỳ: danh sách ô (`widgets`) không đổi theo kỳ,
 * nên các ô khác của trang không bị ẩn rồi hiện lại.
 */
export function myDashboardQueryOptions(params: {
  clinicId: string
  period: DashboardPeriod
}) {
  return queryOptions({
    queryKey: dashboardKeys.me(params.clinicId, params.period),
    queryFn: () => fetchMyDashboard(params),
    enabled: Boolean(params.clinicId),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  })
}
