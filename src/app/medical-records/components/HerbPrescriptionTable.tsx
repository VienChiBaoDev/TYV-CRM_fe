import type { HerbUsageMethod } from "@/app/medical-records/constants/herb-usage-method"
import { getHerbUsageMethodLabel } from "@/app/medical-records/constants/herb-usage-method"
import type { Herb } from "@/app/medical-records/interfaces/types"
import { formatHerbLot } from "@/app/medical-records/utils/format-herb-lot"
import {
  getHerbLineTotal,
  getHerbTotalQuantityLabel,
  getPrescriptionGrandTotal,
  getPrescriptionHerbsTotal,
  hasPricedHerbs,
  normalizeDoseCount,
  normalizePreparationFee,
} from "@/app/medical-records/utils/herb-pricing"
import { getMedicineNote } from "@/app/medical-records/utils/herb-warnings"
import { medicineDetailQueryOptions } from "@/app/medicines/queries/medicine-query"
import { useUsageMethods } from "@/app/settings/hooks/use-usage-methods"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { PERMISSIONS } from "@/constants/permissions"
import { useCan } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { Info } from "lucide-react"
import { Fragment } from "react"

/**
 * Hiển thị các lô vị của vị.
 * */
export function HerbLotLines({ lots }: { lots?: Herb["lots"] }) {
  if (!lots?.length) return null
  return (
    <span className="mt-0.5 block text-[10px] font-normal text-slate-500">
      {lots.map((lot) => (
        <span key={lot.lotId} className="block">
          {formatHerbLot(lot)}
        </span>
      ))}
    </span>
  )
}

function HerbNote({ medicineId }: { medicineId: string }) {
  const canReadMedicines = useCan(PERMISSIONS.MEDICINES_READ)
  const { data: medicine } = useQuery({
    ...medicineDetailQueryOptions(medicineId),
    enabled: canReadMedicines,
  })
  const note = getMedicineNote(medicine)
  if (!note) return null

  return (
    <span className="mt-0.5 flex items-start gap-1 text-[10px] font-normal text-amber-700">
      <Info className="mt-px size-3 shrink-0" />
      {note}
    </span>
  )
}

interface HerbPrescriptionTableProps {
  herbs: Herb[]
  doseCount?: number
  usageMethod?: HerbUsageMethod
  preparationFee?: number
  emptyMessage?: string
  className?: string
  compact?: boolean
  /** Ô cột Lô (chọn lô / đã trừ) — thay dòng lô dưới tên. */
  renderLotCell?: (herb: Herb, index: number) => React.ReactNode
  /** Thay dòng lô tĩnh — ghi chú phụ dưới tên (khi không dùng renderLotCell). */
  belowName?: (herb: Herb, index: number) => React.ReactNode
}

export function HerbPrescriptionTable({
  herbs,
  doseCount: doseCountProp,
  usageMethod,
  preparationFee: preparationFeeProp,
  emptyMessage = "Chưa có chỉ định bốc thuốc.",
  className,
  compact = false,
  renderLotCell,
  belowName,
}: HerbPrescriptionTableProps) {
  const { names: usageMethodNames } = useUsageMethods()
  const hasLotColumn = Boolean(renderLotCell)
  const baseColumnCount = compact ? 6 : 7
  const columnCount = baseColumnCount + (hasLotColumn ? 1 : 0)
  const footerLabelColSpan = columnCount - 1
  const showLotsUnderName = !belowName && !hasLotColumn

  if (herbs.length === 0) {
    return (
      <p className={cn("text-[11px] text-slate-400 italic", className)}>
        {emptyMessage}
      </p>
    )
  }

  const showPricing = hasPricedHerbs(herbs)
  const herbsSubtotal = getPrescriptionHerbsTotal(herbs)
  const doseCount = normalizeDoseCount(doseCountProp)
  const preparationFee = normalizePreparationFee(preparationFeeProp)
  const prescriptionGrandTotal = getPrescriptionGrandTotal(herbs, {
    doseCount: doseCountProp,
    preparationFee: preparationFeeProp,
  })

  if (!showPricing) {
    return (
      <div
        className={cn(
          "grid grid-cols-2 gap-3 sm:grid-cols-3",
          compact && "gap-2 sm:grid-cols-4",
          className
        )}
      >
        {herbs.map((herb, index) => (
          <div
            key={`${herb.name}-${index}`}
            className="border-amber-201/40 shadow-3xs flex items-center justify-between rounded-lg border bg-white p-2"
          >
            <span className="text-slate-755 font-semibold">{herb.name}</span>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
              {herb.weight}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-lg border border-slate-200",
        className
      )}
    >
      <table className="w-full min-w-max text-left text-xs">
        <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
          <tr>
            <th className="min-w-[8rem] px-2.5 py-2 whitespace-nowrap">
              Tên vị thuốc
            </th>
            {hasLotColumn ? (
              <th className="px-2.5 py-2 whitespace-nowrap">Lô</th>
            ) : null}
            <th className="px-2.5 py-2 text-right whitespace-nowrap">SL</th>
            <th className="px-2.5 py-2 text-right">Tổng SL</th>
            <th className="px-2.5 py-2 sm:table-cell">Thứ tự sắc</th>
            <th className="px-2.5 py-2 sm:table-cell">Ghi chú</th>
            {!compact && (
              <th className="px-2.5 py-2 text-right md:table-cell">Đơn giá</th>
            )}
            <th className="px-2.5 py-2 text-right">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {herbs.map((herb, index) => {
            const lineTotal = getHerbLineTotal(herb)

            return (
              <Fragment key={`${herb.medicineId ?? herb.name}-${index}`}>
                <tr className="border-t border-slate-100">
                  <td className="px-2.5 py-2 font-medium text-slate-800">
                    {herb.name}
                    {showLotsUnderName ? (
                      <HerbLotLines lots={herb.lots} />
                    ) : null}
                    {herb.medicineId && (
                      <HerbNote medicineId={herb.medicineId} />
                    )}
                  </td>
                  {hasLotColumn ? (
                    <td className="px-2.5 py-2 align-top">
                      {renderLotCell?.(herb, index) ?? "—"}
                    </td>
                  ) : null}
                  <td className="px-2.5 py-2 text-right font-mono whitespace-nowrap text-slate-700">
                    {herb.quantity != null && herb.unit
                      ? `${herb.quantity} ${herb.unit}`
                      : herb.weight}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono font-semibold text-slate-700">
                    {getHerbTotalQuantityLabel(herb, doseCount)}
                  </td>
                  <td className="px-2.5 py-2 text-slate-600 sm:table-cell">
                    {herb.decoctionOrder ?? "—"}
                  </td>
                  <td className="px-2.5 py-2 text-slate-600 sm:table-cell">
                    {herb.decoctionPrep ?? "—"}
                  </td>
                  {!compact && (
                    <td className="px-2.5 py-2 text-right text-slate-600 md:table-cell">
                      {herb.unitPrice != null
                        ? `${formatPrice(herb.unitPrice)} đ`
                        : "—"}
                    </td>
                  )}
                  <td className="px-2.5 py-2 text-right font-semibold text-emerald-800">
                    {lineTotal != null ? `${formatPrice(lineTotal)} đ` : "—"}
                  </td>
                </tr>
                {belowName ? (
                  <tr>
                    <td colSpan={columnCount} className="px-2.5 pt-0 pb-2">
                      {belowName(herb, index)}
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 bg-slate-50/80 whitespace-nowrap">
            <td
              colSpan={footerLabelColSpan}
              className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase"
            >
              Tổng thành tiền (1 thang)
            </td>
            <td className="px-2.5 py-2 text-right text-xs font-semibold text-slate-700">
              {formatPrice(herbsSubtotal)} đ
            </td>
          </tr>
          <tr className="border-t border-slate-100 bg-slate-50/50 whitespace-nowrap">
            <td
              colSpan={footerLabelColSpan}
              className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase"
            >
              Tổng thang
            </td>
            <td className="px-2.5 py-2 text-right font-mono text-xs font-semibold text-slate-700">
              {doseCount}
            </td>
          </tr>
          <tr className="border-t border-slate-100 bg-slate-50/50 whitespace-nowrap">
            <td
              colSpan={footerLabelColSpan}
              className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase"
            >
              Sản phẩm
            </td>
            <td className="px-2.5 py-2 text-right text-xs font-semibold text-slate-700">
              {getHerbUsageMethodLabel(usageMethod, usageMethodNames)}
            </td>
          </tr>
          <tr className="border-t border-slate-100 bg-slate-50/50 whitespace-nowrap">
            <td
              colSpan={footerLabelColSpan}
              className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase"
            >
              Phí
            </td>
            <td className="px-2.5 py-2 text-right text-xs font-semibold text-slate-700">
              {formatPrice(preparationFee)} đ
            </td>
          </tr>
          <tr className="border-t border-slate-200 bg-emerald-50/60 whitespace-nowrap">
            <td
              colSpan={footerLabelColSpan}
              className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase"
            >
              Tổng thanh toán
            </td>
            <td className="px-2.5 py-2 text-right text-sm font-bold text-emerald-800">
              {formatPrice(prescriptionGrandTotal)} đ
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
