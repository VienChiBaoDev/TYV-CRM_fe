import { useCallback, useEffect, useMemo, useRef } from "react"
import { useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

import { useActiveClinic } from "@/hooks/use-active-clinic"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import {
  REVENUE_URL_PARAM_KEYS,
  type RevenueParams,
  type RevenueTabKey,
} from "../types/revenue"

/**
 * Bộ lọc doanh thu đã áp dụng, đọc và ghi trên URL; cơ sở lấy từ ô chọn cơ sở chung. Hook không kiểm hợp lệ: giá trị sai được gửi
 * nguyên cho BE, BE trả 400 kèm thông điệp.
 */
export function useRevenueQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { activeClinicId, clinicOptions } = useActiveClinic()
  const { isSuccess: clinicsLoaded } = useQuery(clinicOptionsQueryOptions())

  // Đổi cơ sở ở ô chọn chung: về trang 1 (thay URL, không thêm lịch sử).
  const previousClinicId = useRef(activeClinicId)
  useEffect(() => {
    if (previousClinicId.current === activeClinicId) return
    const hadClinic = previousClinicId.current !== null
    previousClinicId.current = activeClinicId
    if (!hadClinic) return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete("page")
        return next
      },
      { replace: true }
    )
  }, [activeClinicId, setSearchParams])

  const params = useMemo(() => {
    const out: RevenueParams = {}
    for (const key of REVENUE_URL_PARAM_KEYS) {
      const value = searchParams.get(key)
      if (value) out[key] = value
    }
    if (activeClinicId) out.clinicId = activeClinicId
    return out
  }, [searchParams, activeClinicId])

  const page = searchParams.get("page") ?? "1"
  const tab: RevenueTabKey = searchParams.get("tab") === "kpi" ? "kpi" : "revenue"
  // Chờ biết cơ sở đang chọn rồi mới gọi API, để không gọi hai lần sau F5. Chỉ gọi không kèm cơ sở
  // khi người dùng thật sự không có cơ sở nào (BE tự giới hạn).
  const ready =
    activeClinicId !== null || (clinicsLoaded && clinicOptions.length === 0)

  const apply = useCallback(
    (next: RevenueParams) => {
      setSearchParams((prev) => {
        const out = new URLSearchParams()
        const currentTab = prev.get("tab")
        if (currentTab) out.set("tab", currentTab)
        for (const key of REVENUE_URL_PARAM_KEYS) {
          const value = next[key]
          if (value) out.set(key, value)
        }
        return out
      })
    },
    [setSearchParams]
  )

  const reset = useCallback(() => {
    apply({ preset: "thisMonth" })
  }, [apply])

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
