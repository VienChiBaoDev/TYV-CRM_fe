import type { ReactNode } from "react"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

import { cn } from "@/lib/utils"
import { LIST_ROW_HEIGHT } from "./list-layout"

/**
 * Khung danh sách cố định: thân luôn cao ít nhất `headHeight + rows × rowHeight`, kể cả khi ít dòng hơn hoặc rỗng,
 * rồi đến `footer` (thường là `ListFooter`). Rỗng thì `empty` (câu của spec 5.6) nằm giữa khung đó thay cho `children`.
 * Đặt trong thẻ `SectionCard`; khung tự giãn (`flex-1`) khi thẻ bị kéo cao hơn nội dung để bằng thẻ bên cạnh.
 *
 * Bảng: truyền `minWidthClass` (ví dụ `"min-w-[560px]"`) để cuộn ngang trong thẻ khi thiếu chỗ.
 * Thanh cuộn nằm đè lên vùng cuộn nên chiều cao giữ chỗ của danh sách không đổi.
 */
export function FixedList({
  rows,
  rowHeight = LIST_ROW_HEIGHT,
  headHeight = 0,
  minWidthClass,
  empty,
  footer,
  className,
  children,
}: {
  /** Số dòng của một trang. */
  rows: number
  rowHeight?: number
  /** Chiều cao hàng tiêu đề của bảng; danh sách không có tiêu đề thì 0. */
  headHeight?: number
  minWidthClass?: string
  empty?: ReactNode
  footer: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div
        className="flex flex-1 flex-col"
        style={{
          minHeight: headHeight + rows * rowHeight,
        }}
      >
        {empty ? (
          <p className="flex flex-1 items-center justify-center px-4 text-center text-sm text-muted-foreground">
            {empty}
          </p>
        ) : minWidthClass ? (
          <ScrollArea className="flex-1">
            <div className={cn("flex flex-1 flex-col", minWidthClass)}>
              {children}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        ) : (
          children
        )}
      </div>
      {footer}
    </div>
  )
}
