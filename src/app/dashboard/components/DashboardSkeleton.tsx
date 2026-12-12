import { Skeleton } from "@/components/ui/skeleton"

/** Khung chờ khi `/dashboard/me` đang tải lần đầu: 4 ô số và một khối thân. */
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải dashboard" className="contents">
      <div className="grid [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[132px] rounded-[14px]" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-[14px]" />
    </div>
  )
}
