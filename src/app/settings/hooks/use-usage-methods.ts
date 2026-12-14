import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"

import { processingFeesQueryOptions } from "../queries/processing-fee-query"
import type { ProcessingFee } from "../services/processing-fee-api"

/** Cách dùng thuốc của cơ sở: danh sách, tên hiển thị theo mã và phí. */
export function useUsageMethods() {
  const { data, isLoading } = useQuery(processingFeesQueryOptions())

  return useMemo(() => {
    const all: ProcessingFee[] = data ?? []
    return {
      isLoading,
      /** Mọi cách dùng, kể cả đã tắt (để hiển thị đơn cũ). */
      all,
      /** Cách dùng đang bật, dùng cho ô chọn khi kê đơn. */
      active: all.filter((item) => item.isActive),
      names: new Map(all.map((item) => [item.usageMethod, item.name])),
      feeOf: (usageMethod: string): number =>
        all.find((item) => item.usageMethod === usageMethod)?.fee ?? 0,
    }
  }, [data, isLoading])
}
