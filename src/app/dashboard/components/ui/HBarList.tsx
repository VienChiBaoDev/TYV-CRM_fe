import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

/**
 * Danh sách thanh ngang: nhãn, số và thanh độ dài theo `value / max` (mặc định `max` là giá trị lớn nhất).
 * `dense`: mỗi mục một dòng cao 28px (nhãn, thanh, số cạnh nhau) cho hàng thẻ gọn.
 * `spread`: danh sách giãn theo chiều cao còn lại của thẻ (đặt trong cột `flex`), các mục cách đều nhau.
 */
export function HBarList({
  items,
  max,
  dense = false,
  spread = false,
}: {
  items: { label: string; value: number }[]
  max?: number
  dense?: boolean
  spread?: boolean
}) {
  const top = max ?? Math.max(0, ...items.map((item) => item.value))

  return (
    <ul
      className={
        spread
          ? "flex flex-1 flex-col justify-around gap-3"
          : dense
            ? "space-y-0"
            : "space-y-3"
      }
    >
      {items.map((item, index) => {
        const ratio = top > 0 ? Math.min(Math.max(item.value / top, 0), 1) : 0
        const bar = (
          <Progress
            value={ratio * 100}
            aria-hidden="true"
            className={cn(
              "h-2 *:data-[slot=progress-indicator]:rounded-full *:data-[slot=progress-indicator]:bg-[color-mix(in_oklch,var(--chart-1)_55%,var(--background))]",
              dense ? "min-w-0 flex-1" : "mt-1.5"
            )}
          />
        )

        return dense ? (
          <li
            key={`${index}-${item.label}`}
            className="flex h-7 items-center gap-3 text-[13px]"
          >
            <span className="w-28 shrink-0 truncate" title={item.label}>
              {item.label}
            </span>
            {bar}
            <span className="w-8 shrink-0 text-right font-bold tabular-nums">
              {item.value}
            </span>
          </li>
        ) : (
          <li key={`${index}-${item.label}`}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="min-w-0 truncate">{item.label}</span>
              <span className="shrink-0 font-bold tabular-nums">
                {item.value}
              </span>
            </div>
            {bar}
          </li>
        )
      })}
    </ul>
  )
}
