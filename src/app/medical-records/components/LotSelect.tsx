import type { HerbLot } from "@/app/medical-records/interfaces/types"
import { formatHerbLot } from "@/app/medical-records/utils/format-herb-lot"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface LotSelectProps {
  label?: string
  placeholder: string
  lots: HerbLot[]
  value: string
  disabled?: boolean
  /** Chỉ hiện mã lô trên trigger; danh sách vẫn đủ tồn/HSD. */
  lotNumberOnly?: boolean
  triggerClassName?: string
  onChange: (lotId: string) => void
}

/** Ô chọn lô: số lô, số còn, hạn dùng. Dùng lúc kê đơn và lúc bốc thuốc. */
export function LotSelect({
  label = "Lô",
  placeholder,
  lots,
  value,
  disabled,
  lotNumberOnly,
  triggerClassName,
  onChange,
}: LotSelectProps) {
  const selected = lots.find((lot) => lot.lotId === value)

  return (
    <div>
      {label ? (
        <label className="mb-1 block text-[10px] font-medium text-slate-600">
          {label}
        </label>
      ) : null}
      <Select
        value={value || undefined}
        onValueChange={onChange}
        disabled={disabled ?? lots.length === 0}
      >
        <SelectTrigger
          aria-label={label || "Lô"}
          className={triggerClassName ?? "h-8 w-full text-xs shadow-xs"}
        >
          {lotNumberOnly && selected ? (
            <span className="truncate font-mono">{selected.lotNumber}</span>
          ) : (
            <SelectValue placeholder={placeholder} />
          )}
        </SelectTrigger>
        <SelectContent>
          {lots.map((lot) => (
            <SelectItem key={lot.lotId} value={lot.lotId} className="text-xs">
              {formatHerbLot(lot)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
