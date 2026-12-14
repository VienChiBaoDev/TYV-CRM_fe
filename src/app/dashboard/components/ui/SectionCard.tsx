import { useId, type ReactNode } from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
    <Card
      role="region"
      aria-labelledby={header ? undefined : titleId}
      aria-label={header ? ariaLabel : undefined}
      className={cn(
        "min-w-0 [--card-spacing:--spacing(5)]",
        header ? "gap-3" : "gap-4",
        className
      )}
    >
      <CardHeader
        className={
          header
            ? "flex flex-wrap items-center justify-between gap-x-3 gap-y-2"
            : "gap-x-3 gap-y-0.5"
        }
      >
        {header ? (
          header
        ) : (
          <>
            <CardTitle className="min-w-0">
              <h2 id={titleId} className="font-sans text-base font-semibold">
                {title}
              </h2>
            </CardTitle>
            {description ? (
              <CardDescription className="text-xs">
                {description}
              </CardDescription>
            ) : null}
          </>
        )}
        {action ? (
          <CardAction className={header ? "shrink-0 self-auto" : undefined}>
            {action}
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        {children}
      </CardContent>
    </Card>
  )
}
