import { dispensableLotsQueryOptions } from "@/app/inventory/queries/inventory-query"
import { LotSelect } from "@/app/medical-records/components/LotSelect"
import type { Herb } from "@/app/medical-records/interfaces/types"
import {
  normalizeDoseCount,
  toCatalogQuantity,
} from "@/app/medical-records/utils/herb-pricing"
import { useQuery } from "@tanstack/react-query"
import { useEffect } from "react"

export interface HerbLotPickState {
  primary: string
  second: string
}

/** Lô bác sĩ đã chọn, dược sĩ đổi được. Lô đầu không đủ thì hiện lô nối. */
export function PackHerbLots({
  clinicId,
  herb,
  doseCount,
  value,
  onChange,
  onReady,
  compact = false,
}: {
  clinicId: string
  herb: Herb
  doseCount: number
  value: HerbLotPickState
  onChange: (next: HerbLotPickState) => void
  onReady: (ready: boolean) => void
  /** Gọn trong ô cột bảng — chỉ mã lô trên select. */
  compact?: boolean
}) {
  const medicineId = herb.medicineId ?? ""
  const { data, isLoading, isError } = useQuery({
    ...dispensableLotsQueryOptions(clinicId, medicineId),
  })
  const fromStock = data ?? []
  const known = new Set(fromStock.map((lot) => lot.lotId))
  const lots = [
    ...(herb.lots ?? []).filter((lot) => !known.has(lot.lotId)),
    ...fromStock,
  ]
  const catalogUnit = fromStock[0]?.unit || herb.unit || ""
  const need =
    herb.quantity != null
      ? Math.round(
          toCatalogQuantity(herb.quantity, herb.unit, catalogUnit) *
            normalizeDoseCount(doseCount) *
            1000
        ) / 1000
      : 0
  const primary = lots.find((lot) => lot.lotId === value.primary)
  const primaryShort = Boolean(
    primary && need > 0 && primary.remainingQuantity < need
  )
  const secondLots = lots.filter((lot) => lot.lotId !== value.primary)
  const ready =
    !isLoading &&
    Boolean(value.primary) &&
    (!primaryShort || Boolean(value.second))
  useEffect(() => {
    if (medicineId) onReady(ready)
  }, [medicineId, onReady, ready])

  if (!medicineId) return null

  const primaryPlaceholder = isLoading
    ? "Đang tải lô..."
    : isError
      ? "Không tải được lô"
      : lots.length === 0
        ? "Không có lô còn hạn"
        : "Chọn lô"

  if (compact) {
    return (
      <div className="min-w-[6.5rem] space-y-1">
        <LotSelect
          label=""
          lotNumberOnly
          triggerClassName="h-8 w-[6.5rem] max-w-full font-mono text-xs shadow-xs"
          placeholder={primaryPlaceholder}
          lots={lots}
          value={value.primary}
          onChange={(lotId) =>
            onChange({
              primary: lotId,
              second: lotId === value.second ? "" : value.second,
            })
          }
        />
        {primaryShort ? (
          <LotSelect
            label=""
            lotNumberOnly
            triggerClassName="h-8 w-[6.5rem] max-w-full font-mono text-xs shadow-xs"
            placeholder={
              secondLots.length === 0 ? "Không còn lô khác" : "Lô nối"
            }
            lots={secondLots}
            value={value.second}
            onChange={(lotId) => onChange({ ...value, second: lotId })}
          />
        ) : null}
        {isError ? (
          <p className="text-[10px] text-red-600">Không tải được lô</p>
        ) : null}
        {primaryShort ? (
          <p className="max-w-[12rem] text-[10px] font-medium text-amber-700">
            {primary?.lotNumber} còn{" "}
            {primary?.remainingQuantity.toLocaleString("vi-VN")} {catalogUnit}
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="w-72 max-w-full">
        <LotSelect
          placeholder={primaryPlaceholder}
          lots={lots}
          value={value.primary}
          onChange={(lotId) =>
            onChange({
              primary: lotId,
              second: lotId === value.second ? "" : value.second,
            })
          }
        />
      </div>
      {primaryShort ? (
        <div className="w-72 max-w-full">
          <LotSelect
            label="Lô 2"
            placeholder={
              secondLots.length === 0 ? "Không còn lô khác" : "Chọn lô nối"
            }
            lots={secondLots}
            value={value.second}
            onChange={(lotId) => onChange({ ...value, second: lotId })}
          />
        </div>
      ) : null}
      {isLoading ? (
        <span className="pb-2 text-[10px] text-slate-500">Đang tải lô...</span>
      ) : null}
      {isError ? (
        <span className="pb-2 text-[10px] text-red-600">Không tải được lô</span>
      ) : null}
      {primaryShort ? (
        <p className="pb-2 text-[11px] font-medium text-amber-700">
          Lô {primary?.lotNumber} còn{" "}
          {primary?.remainingQuantity.toLocaleString("vi-VN")} {catalogUnit},
          cần {need.toLocaleString("vi-VN")} {catalogUnit}.
        </p>
      ) : null}
    </div>
  )
}
