import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"
import type { DashboardMeResponse, DashboardPeriod } from "../types/dashboard"

export async function fetchMyDashboard(params: {
  clinicId: string
  period: DashboardPeriod
}): Promise<DashboardMeResponse> {
  const { data } = await httpService.get<DashboardMeResponse>(
    API_PATHS.dashboard.me,
    { params }
  )
  return data
}
