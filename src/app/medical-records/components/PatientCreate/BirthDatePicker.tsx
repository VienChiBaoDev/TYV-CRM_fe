import { CalendarDays } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  nextBirthInput,
  parseBirth,
} from "@/app/medical-records/utils/birth-input"

const MIN_MONTH = new Date(1900, 0, 1)
/** Tháng mở sẵn khi chưa nhập gì, để đỡ phải kéo từ năm hiện tại về */
const DEFAULT_VIEW = new Date(1980, 0, 1)

const pad = (n: number) => String(n).padStart(2, "0")

function toDate(input: string): Date | null {
  const iso = parseBirth(input)
  if (!iso) return null
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function ageOf(birth: Date, today: Date): number {
  const hadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() >= birth.getDate())
  return today.getFullYear() - birth.getFullYear() - (hadBirthday ? 0 : 1)
}

interface BirthDatePickerProps {
  id: string
  /** dd-mm-yyyy */
  value: string
  onChange: (value: string) => void
}

/** Gõ trực tiếp dd-mm-yyyy, hoặc bấm biểu tượng lịch để chọn ngày. */
export function BirthDatePicker({ id, value, onChange }: BirthDatePickerProps) {
  const today = new Date()
  const selected = toDate(value)
  // Đã gõ đủ mà vẫn sai: ví dụ 31-02, ngày trong tương lai, năm trước 1900
  const invalid = value.length === 10 && !selected
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <Input
          id={id}
          className="h-9 bg-white pr-24"
          placeholder="dd-mm-yyyy"
          inputMode="numeric"
          maxLength={10}
          value={value}
          aria-invalid={invalid}
          onChange={(e) => onChange(nextBirthInput(value, e.target.value))}
        />
        <div className="absolute inset-y-0 right-1 flex items-center gap-1">
          {selected && (
            <Badge className="rounded bg-[#1f4d3a]/10 text-[11px] font-semibold text-[#1f4d3a]">
              {ageOf(selected, today)} tuổi
            </Badge>
          )}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Chọn ngày sinh"
                className="text-[#1f4d3a]"
              >
                <CalendarDays />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0">
              <Calendar
                mode="single"
                captionLayout="dropdown"
                startMonth={MIN_MONTH}
                endMonth={today}
                defaultMonth={selected ?? DEFAULT_VIEW}
                disabled={{ after: today }}
                selected={selected ?? undefined}
                onSelect={(date) => {
                  if (!date) return
                  onChange(
                    `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`
                  )
                  setOpen(false)
                }}
                autoFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
      {invalid && (
        <p role="alert" className="text-xs text-destructive">
          Ngày sinh không tồn tại hoặc ngoài khoảng cho phép
        </p>
      )}
    </div>
  )
}
