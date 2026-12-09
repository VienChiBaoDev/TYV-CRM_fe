import { cn } from "@/lib/utils"

import { ROOM_DRAW_STYLE_OPTIONS } from "../constants/room"
import type { RoomDrawStyle } from "../types/room"

/** Hình minh hoạ nhỏ cho từng kiểu vẽ (cùng màu với sơ đồ phòng). */
function DrawStyleThumbnail({ style }: { style: RoomDrawStyle }) {
  return (
    <svg viewBox="0 0 120 80" className="block h-auto w-full" aria-hidden>
      <rect
        x="3"
        y="3"
        width="114"
        height="74"
        rx="5"
        className="fill-stone-50 stroke-slate-400"
        strokeWidth="3"
      />
      {style === "BED" ? (
        <>
          <rect
            x="8"
            y="10"
            width="44"
            height="22"
            rx="4"
            className="fill-white stroke-rose-400"
            strokeWidth="1.5"
          />
          <rect
            x="20"
            y="12"
            width="30"
            height="18"
            rx="3"
            className="fill-rose-100"
          />
          <rect
            x="68"
            y="10"
            width="44"
            height="22"
            rx="4"
            className="fill-green-50 stroke-green-400"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <rect
            x="8"
            y="44"
            width="44"
            height="22"
            rx="4"
            className="fill-green-50 stroke-green-400"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
        </>
      ) : null}
      {style === "DESK" ? (
        <>
          <circle
            cx="50"
            cy="14"
            r="6"
            className="fill-slate-200 stroke-slate-300"
          />
          <rect
            x="22"
            y="22"
            width="56"
            height="16"
            rx="3"
            className="fill-stone-100 stroke-stone-300"
          />
          <circle
            cx="50"
            cy="52"
            r="9"
            className="fill-rose-100 stroke-rose-400"
            strokeWidth="1.5"
          />
          <rect
            x="88"
            y="10"
            width="24"
            height="54"
            rx="4"
            className="fill-slate-50 stroke-slate-200"
          />
        </>
      ) : null}
      {style === "CHAIR" ? (
        <>
          {[24, 50, 76, 102].map((cx, index) => (
            <circle
              key={cx}
              cx={cx}
              cy="26"
              r="9"
              strokeWidth="1.5"
              className={
                index < 2
                  ? "fill-rose-100 stroke-rose-400"
                  : "fill-green-50 stroke-green-400"
              }
              strokeDasharray={index < 2 ? undefined : "3 2"}
            />
          ))}
          <circle
            cx="24"
            cy="56"
            r="9"
            strokeWidth="1.5"
            strokeDasharray="3 2"
            className="fill-green-50 stroke-green-400"
          />
        </>
      ) : null}
    </svg>
  )
}

interface DrawStylePickerProps {
  value: RoomDrawStyle
  onChange: (value: RoomDrawStyle) => void
}

/** Chọn kiểu vẽ chỗ của loại phòng: dữ liệu quyết định hình vẽ, không phải tên loại. */
export function DrawStylePicker({ value, onChange }: DrawStylePickerProps) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup">
      {ROOM_DRAW_STYLE_OPTIONS.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-lg border-2 p-1.5 pb-2 text-center transition-colors",
              selected
                ? "border-emerald-700 ring-2 ring-emerald-100"
                : "border-slate-200 hover:border-slate-300"
            )}
          >
            <DrawStyleThumbnail style={option.value} />
            <span className="mt-1 block text-xs font-semibold">
              {option.label}
            </span>
            <span className="block text-[10px] text-muted-foreground">
              {option.hint}
            </span>
          </button>
        )
      })}
    </div>
  )
}
