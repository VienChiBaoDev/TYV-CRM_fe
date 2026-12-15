import { formatPrice } from "@/app/treatment-services/utils/format-price"

/** `1.234.567 ₫`; số âm có dấu "−". */
export function formatMoneyVnd(amount: number): string {
  return `${amount < 0 ? "−" : ""}${formatPrice(Math.abs(amount))} ₫`
}
