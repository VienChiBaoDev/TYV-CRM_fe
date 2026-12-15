import type { ComponentProps } from "react"

import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/**
 * Hàng tab trong thẻ dashboard: mỗi tab cao 36px (spec 5.7), hàng tự cao theo tab kèm padding 3px,
 * và xuống dòng khi không đủ chỗ trên điện thoại. Dùng trong `Tabs`; đặt vào `header` của `SectionCard`.
 */
export function CardTabsList({
  className,
  ...props
}: ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={cn(
        "max-w-full flex-wrap group-data-horizontal/tabs:h-auto",
        className
      )}
      {...props}
    />
  )
}

export function CardTabsTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsTrigger>) {
  return <TabsTrigger className={cn("h-9 px-3", className)} {...props} />
}
