import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"

import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import { useCan } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { inventoryAlertsQueryOptions } from "../queries/inventory-query"

/** Cảnh báo kho theo từng vị trí kho.
 * Hiển thị ở màn hình kho và màn hình phiếu xuất kho.
 */
export function InventoryAlerts({ clinicId }: { clinicId: string }) {
  /** Lấy cảnh báo kho theo từng vị trí kho. */
  const { data, isError } = useQuery(inventoryAlertsQueryOptions(clinicId))
  /** Kiểm tra xem có quyền đọc đơn hàng không. */
  const canReadOrders = useCan(PERMISSIONS.PHARMACY_READ)

  if (isError) {
    return (
      <p className="mt-3 text-sm text-red-600">Không tải được cảnh báo kho.</p>
    )
  }

  const cards = [
    {
      label: "Đơn chưa làm",
      value: data?.pendingOrders,
      to: canReadOrders ? urlPaths.pharmacyOrders : undefined,
    },
    { label: "Lô sắp hết hạn", value: data?.expiringLots },
    { label: "Lô hết hạn", value: data?.expiredLots },
    { label: "Tủ sắp hết", value: data?.lowStockItems },
    { label: "Tủ hết hàng", value: data?.outOfStockItems },
  ]

  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map(({ label, value, to }) => {
        const className = cn(
          "rounded-lg border bg-white px-3 py-2 text-sm text-slate-600",
          value ? "border-amber-300 bg-amber-50" : "border-slate-200"
        )
        const content = (
          <>
            <span className="mr-1.5 text-lg font-bold text-slate-800">
              {value ?? "–"}
            </span>
            {label}
          </>
        )
        return to ? (
          <Link
            key={label}
            to={to}
            className={cn(className, "hover:border-emerald-500")}
          >
            {content}
          </Link>
        ) : (
          <div key={label} className={className}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
