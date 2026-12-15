import { useCallback, useEffect, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

import { useActiveClinic } from "@/hooks/use-active-clinic"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import {
  REVENUE_PARAM_KEYS,
  type RevenueParams,
  type RevenueTabKey,
} from "../types/revenue"

/**
 * Bộ lọc doanh thu đã áp dụng, đọc và ghi trên URL. Hook không kiểm hợp lệ: giá trị sai được gửi
 * nguyên cho BE, BE trả 400 kèm thông điệp.
 */
export function useRevenueQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { activeClinicId, clinicOptions } = useActiveClinic()
  const { isSuccess: clinicsLoaded } = useQuery(clinicOptionsQueryOptions())
  const hasClinicParam = searchParams.has("clinicId")

  // Lần đầu vào trang: lấy cơ sở đang chọn (thay URL, không thêm lịch sử).
  useEffect(() => {
    if (hasClinicParam || !activeClinicId) return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set("clinicId", activeClinicId)
        return next
      },
      { replace: true }
    )
  }, [hasClinicParam, activeClinicId, setSearchParams])

  const params = useMemo(() => {
    const out: RevenueParams = {}
    for (const key of REVENUE_PARAM_KEYS) {
      const value = searchParams.get(key)
      if (value) out[key] = value
    }
    return out
  }, [searchParams])

  const page = searchParams.get("page") ?? "1"
  const tab: RevenueTabKey = searchParams.get("tab") === "kpi" ? "kpi" : "revenue"
  // Chờ cơ sở mặc định lên URL rồi mới gọi API, để không gọi hai lần. Khi danh sách cơ sở có phần
  // tử, useActiveClinic luôn chọn một cơ sở (store chưa có giá trị ở lần render đầu sau F5), nên chỉ
  // gọi không kèm cơ sở khi người dùng thật sự không có cơ sở nào (BE tự giới hạn).
  const ready = hasClinicParam || (clinicsLoaded && clinicOptions.length === 0)

  const apply = useCallback(
    (next: RevenueParams) => {
      setSearchParams((prev) => {
        const out = new URLSearchParams()
        const currentTab = prev.get("tab")
        if (currentTab) out.set("tab", currentTab)
        for (const key of REVENUE_PARAM_KEYS) {
          const value = next[key]
          if (value) out.set(key, value)
        }
        return out
      })
    },
    [setSearchParams]
  )

  const reset = useCallback(() => {
    apply({ preset: "thisMonth", clinicId: activeClinicId ?? "all" })
  }, [apply, activeClinicId])

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const out = new URLSearchParams(prev)
        if (nextPage <= 1) out.delete("page")
        else out.set("page", String(nextPage))
        return out
      })
    },
    [setSearchParams]
  )

  const setTab = useCallback(
    (nextTab: RevenueTabKey) => {
      setSearchParams((prev) => {
        const out = new URLSearchParams(prev)
        if (nextTab === "revenue") out.delete("tab")
        else out.set("tab", nextTab)
        return out
      })
    },
    [setSearchParams]
  )

  return { params, page, tab, ready, apply, reset, setPage, setTab }
}
