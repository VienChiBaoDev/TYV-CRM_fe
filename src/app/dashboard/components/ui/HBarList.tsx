/** Danh sách thanh ngang: nhãn, số và thanh độ dài theo `value / max` (mặc định `max` là giá trị lớn nhất). */
export function HBarList({
  items,
  max,
}: {
  items: { label: string; value: number }[]
  max?: number
}) {
  const top = max ?? Math.max(0, ...items.map((item) => item.value))

  return (
    <ul className="space-y-3">
      {items.map((item, index) => {
        const ratio = top > 0 ? Math.min(Math.max(item.value / top, 0), 1) : 0
        return (
          <li key={`${index}-${item.label}`}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="min-w-0 truncate">{item.label}</span>
              <span className="shrink-0 font-bold tabular-nums">
                {item.value}
              </span>
            </div>
            <div
              className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${ratio * 100}%`,
                  background:
                    "color-mix(in oklch, var(--chart-1) 55%, var(--background))",
                }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
