import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"
import { LIST_ROW_HEIGHT } from "./list-layout"

/**
 * Khung danh sách cố định: thân luôn cao ít nhất `headHeight + rows × rowHeight`, kể cả khi ít dòng hơn hoặc rỗng,
 * rồi đến `footer` (thường là `ListFooter`). Rỗng thì `empty` (câu của spec 5.6) nằm giữa khung đó thay cho `children`.
 * Đặt trong thẻ `SectionCard`; khung tự giãn (`flex-1`) khi thẻ bị kéo cao hơn nội dung để bằng thẻ bên cạnh.
 *
 * Bảng: truyền `minWidthClass` (class nguyên văn, ví dụ `"min-w-[560px]"`) để khung bọc bảng trong vùng cuộn ngang với bề rộng
 * tối thiểu đó (điện thoại cuộn ngang trong thẻ). Thanh cuộn ngang kiểu cũ (Windows, không phải thanh nổi của macOS) chiếm thêm
 * chiều cao; khung đo bề dày thanh đó và cộng vào chiều cao giữ chỗ, nên trang đủ dòng và trang cuối ít dòng vẫn cao bằng nhau.
 * Thanh nổi (bề dày 0) thì chiều cao không đổi. Câu rỗng không bọc trong vùng cuộn nên không cộng bề dày này.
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
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [scrollbar, setScrollbar] = useState(0)
  const scrolls = minWidthClass !== undefined && !empty

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    // Bề dày thanh cuộn ngang = phần offsetHeight không thuộc clientHeight; chỉ có khi bảng rộng hơn khung.
    const observer = new ResizeObserver(() => {
      const next = scroller.offsetHeight - scroller.clientHeight
      setScrollbar((prev) => (prev === next ? prev : next))
    })
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [scrolls])

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div
        className="flex flex-1 flex-col"
        style={{
          minHeight: headHeight + rows * rowHeight + (scrolls ? scrollbar : 0),
        }}
      >
        {empty ? (
          <p className="flex flex-1 items-center justify-center px-4 text-center text-sm text-muted-foreground">
            {empty}
          </p>
        ) : scrolls ? (
          <div
            ref={scrollerRef}
            className="flex flex-1 flex-col overflow-x-auto overflow-y-hidden"
          >
            <div className={cn("flex flex-1 flex-col", minWidthClass)}>
              {children}
            </div>
          </div>
        ) : (
          children
        )}
      </div>
      {footer}
    </div>
  )
}
