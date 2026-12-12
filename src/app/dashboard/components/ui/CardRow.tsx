import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Tỉ lệ rộng các thẻ trong hàng từ `xl` (1280px); hẹp hơn thì xếp chồng, mỗi thẻ cả hàng. */
const COLUMNS = {
  "2:1": "xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  "2:1:1": "xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]",
} as const

/**
 * Hàng thẻ cao bằng nhau (spec dashboard 5.8): các thẻ con kéo giãn theo thẻ cao nhất (`items-stretch`, thẻ con `h-full`).
 * Mỗi con trực tiếp là một thẻ (`SectionCard`, hoặc `Tabs` bọc một `SectionCard`). Thẻ có tab: `SectionCard className="h-full"`
 * và `TabsContent className="flex min-h-0 flex-1 flex-col"`, nếu không thanh đáy của thẻ có tab nổi lên giữa thẻ khi thẻ bên cạnh cao hơn.
 */
export function CardRow({
  ratio = "2:1",
  className,
  children,
}: {
  ratio?: keyof typeof COLUMNS
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 items-stretch gap-4 [&>*]:h-full [&>*]:min-w-0",
        COLUMNS[ratio],
        className
      )}
    >
      {children}
    </div>
  )
}
