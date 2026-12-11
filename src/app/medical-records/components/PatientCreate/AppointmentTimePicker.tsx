import { ChevronDown, Clock } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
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
        <Button
          id={id}
          type="button"
          variant="outline"
          size="lg"
          className="w-full justify-start font-normal"
        >
          <Clock className="text-[#1f4d3a]" />
          <span
            className={cn(
              value ? "font-semibold tabular-nums" : "text-muted-foreground"
            )}
          >
            {value || "Chọn giờ"}
          </span>
          <ChevronDown className="ml-auto opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-2 p-3">
        {SESSIONS.map((session) => (
          <div key={session.label}>
            <p className="mb-1 text-xs font-semibold text-muted-foreground">
              {session.label}
            </p>
            <div className="grid grid-cols-5 gap-1">
              {session.slots.map((slot) => (
                <Button
                  key={slot}
                  type="button"
                  variant="outline"
                  aria-pressed={slot === value}
                  onClick={() => pick(slot)}
                  className={cn(
                    "text-xs font-normal tabular-nums hover:border-[#1f4d3a] hover:bg-[#1f4d3a]/10",
                    slot === value &&
                      "border-[#1f4d3a] bg-[#1f4d3a] font-semibold text-white hover:bg-[#1f4d3a] hover:text-white"
                  )}
                >
                  {slot}
                </Button>
              ))}
            </div>
          </div>
        ))}

        <Separator />
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Giờ khác</span>
          <Input
            type="time"
            aria-label="Giờ khác"
            className="w-28"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={pickNow}
            className="ml-auto px-0 font-semibold text-[#1f4d3a]"
          >
            Bây giờ
          </Button>
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => pick("")}
            className="px-0 text-muted-foreground"
          >
            Xoá
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
