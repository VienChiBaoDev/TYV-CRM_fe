import { ChevronDown, Clock } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const pad = (n: number) => String(n).padStart(2, "0")

/** Các mốc cách nhau 30 phút, tính cả hai đầu. */
function halfHourSlots(fromHour: number, toHour: number, toMinute: number) {
  const slots: string[] = []
  for (let m = fromHour * 60; m <= toHour * 60 + toMinute; m += 30) {
    slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  }
  return slots
}

const SESSIONS = [
  { label: "Sáng", slots: halfHourSlots(7, 11, 30) },
  { label: "Chiều", slots: halfHourSlots(12, 17, 30) },
  { label: "Tối", slots: halfHourSlots(18, 20, 30) },
]

interface AppointmentTimePickerProps {
  id: string
  /** HH:mm, "" = chưa hẹn giờ */
  value: string
  onChange: (value: string) => void
}

export function AppointmentTimePicker({
  id,
  value,
  onChange,
}: AppointmentTimePickerProps) {
  const [open, setOpen] = useState(false)

  const pick = (time: string) => {
    onChange(time)
    setOpen(false)
  }

  const pickNow = () => {
    const now = new Date()
    pick(`${pad(now.getHours())}:${pad(now.getMinutes())}`)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Clock className="h-4 w-4 text-[#1f4d3a]" />
          <span
            className={cn(
              value ? "font-semibold tabular-nums" : "text-muted-foreground"
            )}
          >
            {value || "Chọn giờ"}
          </span>
          <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-2 p-3">
        {SESSIONS.map((session) => (
          <div key={session.label}>
            <p className="mb-1 text-xs font-semibold text-stone-500">
              {session.label}
            </p>
            <div className="grid grid-cols-5 gap-1">
              {session.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => pick(slot)}
                  className={cn(
                    "h-8 rounded-md border border-stone-200 text-xs tabular-nums transition-colors hover:border-[#1f4d3a] hover:bg-[#1f4d3a]/10",
                    slot === value &&
                      "border-[#1f4d3a] bg-[#1f4d3a] font-semibold text-white hover:bg-[#1f4d3a]"
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="flex items-center gap-2 border-t border-stone-200 pt-2">
          <span className="text-xs text-stone-500">Giờ khác</span>
          <Input
            type="time"
            aria-label="Giờ khác"
            className="h-8 w-28 text-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <button
            type="button"
            onClick={pickNow}
            className="ml-auto text-xs font-semibold text-[#1f4d3a] hover:underline"
          >
            Bây giờ
          </button>
          <button
            type="button"
            onClick={() => pick("")}
            className="text-xs text-stone-500 hover:underline"
          >
            Xoá
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
