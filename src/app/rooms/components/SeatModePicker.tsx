import { cn } from "@/lib/utils"

const SEAT_MODE_OPTIONS = [
  {
    hasBeds: true,
    label: "Theo giường",
    hint: "Mỗi giường 1 bệnh nhân, đặt tên từng giường (phòng nghỉ)",
  },
  {
    hasBeds: false,
    label: "Theo sức chứa",
    hint: "Nhập số người tối đa của phòng",
  },
] as const

interface SeatModePickerProps {
  hasBeds: boolean
  onChange: (hasBeds: boolean) => void
  disabled?: boolean
}

/** Cách tính chỗ của loại phòng: theo giường hoặc theo sức chứa. */
export function SeatModePicker({
  hasBeds,
  onChange,
  disabled,
}: SeatModePickerProps) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup">
      {SEAT_MODE_OPTIONS.map((option) => {
        const selected = option.hasBeds === hasBeds
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled && !selected}
            onClick={() => onChange(option.hasBeds)}
            className={cn(
              "rounded-lg border-2 px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              selected
                ? "border-emerald-700 bg-emerald-50"
                : "border-slate-200 hover:border-slate-300"
            )}
          >
            <span className="block text-sm font-semibold">{option.label}</span>
            <span className="block text-xs text-muted-foreground">
              {option.hint}
            </span>
          </button>
        )
      })}
    </div>
  )
}
