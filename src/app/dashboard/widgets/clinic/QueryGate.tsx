import type { ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import type { ClinicQueryState } from "../../hooks/use-clinic-dashboard-data"

/** Thân ô cơ sở: khung chờ khi query riêng chưa có dữ liệu, câu báo lỗi khi query lỗi. */
export function QueryGate({
  state,
  height = 160,
  children,
}: {
  state: ClinicQueryState
  height?: number
  children: ReactNode
}) {
  if (state.isLoaded) return <>{children}</>
  if (state.isError) {
    return (
      <p className="text-sm text-muted-foreground">Không tải được dữ liệu.</p>
    )
  }
  return <Skeleton style={{ height }} className="w-full" />
}
