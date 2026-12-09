import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { nextBirthInput, parseBirth } from "./patientForm"

const MIN_YEAR = 1900
/** Tháng mở sẵn khi chưa nhập gì, để đỡ phải kéo từ năm hiện tại về */
const DEFAULT_VIEW = new Date(1980, 0, 1)
const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]

const HEADER_CLASS =
  "flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold hover:bg-stone-100"
const CELL_CLASS =
  "rounded-md text-sm transition-colors hover:bg-[#1f4d3a]/10 disabled:pointer-events-none disabled:opacity-30"
const ACTIVE_CLASS = "bg-[#1f4d3a] font-semibold text-white hover:bg-[#1f4d3a]"
const ARROW_CLASS =
  "rounded-md p-1.5 text-stone-600 hover:bg-stone-100 disabled:pointer-events-none disabled:opacity-30"

const pad = (n: number) => String(n).padStart(2, "0")

/** Cuộn bảng năm để năm đang xem nằm giữa, không làm cuộn cả trang. */
function centerInList(node: HTMLButtonElement | null) {
  const list = node?.parentElement
  if (!node || !list) return
  list.scrollTop = node.offsetTop - (list.clientHeight - node.offsetHeight) / 2
}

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
  /** Ngày 1 của tháng đang xem */
  const [view, setView] = useState(DEFAULT_VIEW)
  const [panel, setPanel] = useState<"days" | "months" | "years">("days")
  const year = view.getFullYear()
  const month = view.getMonth()

  const handleOpenChange = (next: boolean) => {
    if (next) {
      const base = selected ?? DEFAULT_VIEW
      setView(new Date(base.getFullYear(), base.getMonth(), 1))
      setPanel("days")
    }
    setOpen(next)
  }

  // Tuần bắt đầu từ thứ Hai
  const leadingBlanks = (view.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const isFirstMonth = year === MIN_YEAR && month === 0
  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth()

  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <Input
          id={id}
          className="h-9 bg-white pr-24 text-sm"
          placeholder="dd-mm-yyyy"
          inputMode="numeric"
          maxLength={10}
          value={value}
          aria-invalid={invalid}
          onChange={(e) => onChange(nextBirthInput(value, e.target.value))}
        />
        <div className="absolute inset-y-0 right-1 flex items-center gap-1">
          {selected && (
            <span className="rounded bg-[#1f4d3a]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#1f4d3a]">
              {ageOf(selected, today)} tuổi
            </span>
          )}
          <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Chọn ngày sinh"
                className="rounded-md p-1.5 text-[#1f4d3a] hover:bg-stone-100"
              >
                <CalendarDays className="h-4 w-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 gap-2 p-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Tháng trước"
                  disabled={isFirstMonth}
                  onClick={() => setView(new Date(year, month - 1, 1))}
                  className={cn(ARROW_CLASS, panel !== "days" && "invisible")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-expanded={panel === "months"}
                    onClick={() =>
                      setPanel(panel === "months" ? "days" : "months")
                    }
                    className={HEADER_CLASS}
                  >
                    Tháng {month + 1}
                    <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                  </button>
                  <button
                    type="button"
                    aria-expanded={panel === "years"}
                    onClick={() =>
                      setPanel(panel === "years" ? "days" : "years")
                    }
                    className={HEADER_CLASS}
                  >
                    {year}
                    <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Tháng sau"
                  disabled={isCurrentMonth}
                  onClick={() => setView(new Date(year, month + 1, 1))}
                  className={cn(ARROW_CLASS, panel !== "days" && "invisible")}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {panel === "months" && (
                <div className="grid h-56 grid-cols-3 gap-1">
                  {Array.from({ length: 12 }, (_, i) => i).map((m) => (
                    <button
                      key={m}
                      type="button"
                      disabled={new Date(year, m, 1) > today}
                      onClick={() => {
                        setView(new Date(year, m, 1))
                        setPanel("days")
                      }}
                      className={cn(CELL_CLASS, m === month && ACTIVE_CLASS)}
                    >
                      Tháng {m + 1}
                    </button>
                  ))}
                </div>
              )}

              {panel === "years" && (
                <div className="relative grid h-56 grid-cols-4 content-start gap-1 overflow-y-auto">
                  {Array.from(
                    { length: today.getFullYear() - MIN_YEAR + 1 },
                    (_, i) => MIN_YEAR + i
                  ).map((y) => (
                    <button
                      key={y}
                      ref={y === year ? centerInList : undefined}
                      type="button"
                      onClick={() => {
                        // Không để lịch nhảy sang tháng chưa tới
                        const picked = new Date(y, month, 1)
                        setView(
                          picked > today
                            ? new Date(y, today.getMonth(), 1)
                            : picked
                        )
                        setPanel("days")
                      }}
                      className={cn(
                        CELL_CLASS,
                        "h-8",
                        y === year && ACTIVE_CLASS
                      )}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}

              {panel === "days" && (
                <div className="grid h-56 grid-cols-7 content-start gap-1 text-center">
                  {WEEKDAYS.map((weekday) => (
                    <span
                      key={weekday}
                      className="py-1 text-xs font-semibold text-stone-500"
                    >
                      {weekday}
                    </span>
                  ))}
                  {Array.from({ length: leadingBlanks }, (_, i) => (
                    <span key={`blank-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                    (day) => {
                      const date = new Date(year, month, day)
                      return (
                        <button
                          key={day}
                          type="button"
                          disabled={date > today}
                          onClick={() => {
                            onChange(`${pad(day)}-${pad(month + 1)}-${year}`)
                            setOpen(false)
                          }}
                          className={cn(
                            CELL_CLASS,
                            "h-7",
                            selected?.getTime() === date.getTime() &&
                              ACTIVE_CLASS
                          )}
                        >
                          {day}
                        </button>
                      )
                    }
                  )}
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>
      </div>
      {invalid && (
        <p role="alert" className="text-xs text-red-600">
          Ngày sinh không tồn tại hoặc ngoài khoảng cho phép
        </p>
      )}
    </div>
  )
}
