import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import { PHARMACY_ORDER_STATUS_LABEL } from "../constants/pharmacy-order-status"
import { cn } from "@/lib/utils"

const STATUS_CLASS: Record<PharmacyOrderStatus, string> = {
  REPORTED: "bg-sky-50 text-sky-800 border-sky-200",
  PACKING: "bg-amber-50 text-amber-900 border-amber-200",
  PACKED: "bg-violet-50 text-violet-900 border-violet-200",
  SHIPPED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
}

interface PharmacyOrderStatusBadgeProps {
  status: PharmacyOrderStatus
  className?: string
}

export function PharmacyOrderStatusBadge({
  status,
  className,
}: PharmacyOrderStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        STATUS_CLASS[status],
        className
      )}
    >
      {PHARMACY_ORDER_STATUS_LABEL[status]}
    </span>
  )
}