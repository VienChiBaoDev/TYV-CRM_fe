import { MoneyInput } from "@/components/FieldCustom/MoneyInput"
import { REVENUE_MAX_AMOUNT } from "../types/revenue"

interface RevenueAmountRangeProps {
  min?: string
  max?: string
  onChange: (next: { minAmount?: string; maxAmount?: string }) => void
}

/** Ô bên trong khung: bỏ viền và vòng focus riêng, khung ngoài lo phần đó. */
const INNER_INPUT =
  "h-full w-[116px] rounded-none border-0 bg-transparent px-1 text-right font-sans text-sm shadow-none focus-visible:ring-0 dark:bg-transparent"

/** Khoảng số tiền "Số tiền [Từ] – [Đến] đ" trong một khung, giống một ô nhập. */
export function RevenueAmountRange({ min, max, onChange }: RevenueAmountRangeProps) {
  const toParam = (value: number) => (value ? String(value) : undefined)

  return (
    <div className="flex h-9 items-center rounded-lg border border-input bg-white text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <span className="pr-1 pl-3 whitespace-nowrap text-muted-foreground">Số tiền</span>
      <MoneyInput
        aria-label="Số tiền từ"
        max={REVENUE_MAX_AMOUNT}
        value={Number(min) || 0}
        onChange={(value) => onChange({ minAmount: toParam(value), maxAmount: max })}
        placeholder="Từ"
        className={INNER_INPUT}
      />
      <span className="px-1 text-muted-foreground">–</span>
      <MoneyInput
        aria-label="Số tiền đến"
        max={REVENUE_MAX_AMOUNT}
        value={Number(max) || 0}
        onChange={(value) => onChange({ minAmount: min, maxAmount: toParam(value) })}
        placeholder="Đến"
        className={INNER_INPUT}
      />
      <span className="pr-3 pl-1 text-muted-foreground">đ</span>
    </div>
  )
}
