import { TriangleAlert } from "lucide-react"
import type { StockWarning } from "../services/pharmacy-order-api"
import { formatStockWarning } from "../utils/format-stock-warning"

export function StockWarningsBanner({
  warnings,
}: {
  warnings: StockWarning[] | undefined
}) {
  if (!warnings?.length) return null

  return (
    <div
      role="status"
      className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2"
    >
      <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
        <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden />
        Kho chưa đủ một số vị so với đơn (cảnh báo, không chặn)
      </p>
      <ul className="mt-1 list-disc pl-6 text-xs text-amber-900">
        {warnings.map((warning) => (
          <li key={warning.medicineId}>{formatStockWarning(warning)}</li>
        ))}
      </ul>
    </div>
  )
}
