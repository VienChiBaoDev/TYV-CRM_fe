import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Phần đầu của thẻ: tiêu đề kèm mô tả, hoặc nội dung tuỳ ý (ví dụ hàng tab) kèm nhãn đặt tên cho thẻ. */
type SectionCardHeading =
  | {
      title: string
      description?: string
      header?: never
      ariaLabel?: never
    }
  | {
      title?: never
      description?: never
      header: ReactNode
      ariaLabel: string
    }

/**
 * Thẻ có phần đầu và khu thao tác bên phải (tuỳ chọn).
 * Thẻ có tab: bọc `Tabs` ngoài thẻ, đặt `TabsList` vào `header` và `TabsContent` vào nội dung.
 * Thẻ là cột dọc: phần nội dung có `flex-1` (như `FixedList`) giãn theo chiều cao thẻ. Muốn thẻ cao bằng thẻ bên cạnh thì đặt trong
 * `CardRow` (nó đặt `h-full` cho thẻ con trực tiếp). Thẻ nằm trong `Tabs` cần thêm hai chỗ để thanh đáy luôn nằm sát đáy thẻ:
 * `className="h-full"` trên `SectionCard`, và mỗi `TabsContent` là `className="flex min-h-0 flex-1 flex-col"` (có `flex-1`)
 * để `FixedList` bên trong giãn theo thẻ.
 */
export function SectionCard({
  title,
  description,
  header,
  ariaLabel,
  action,
  className,
  children,
}: SectionCardHeading & {
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={header ? undefined : titleId}
      aria-label={header ? ariaLabel : undefined}
      className={cn(
        "flex min-w-0 flex-col rounded-[14px] border bg-card p-5 text-card-foreground",
        className
      )}
    >
      {header ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {header}
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      )}
      {children}
    </section>
  )
}
