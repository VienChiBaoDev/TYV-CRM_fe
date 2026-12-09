import { Check, ChevronDown } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import {
  PHONE_COUNTRIES,
  phoneCountry,
  sanitizePhone,
  type PhoneCountryCode,
} from "./phone"

interface PhoneInputProps {
  id: string
  country: PhoneCountryCode
  value: string
  onCountryChange: (country: PhoneCountryCode) => void
  onChange: (value: string) => void
}

export function PhoneInput({
  id,
  country,
  value,
  onCountryChange,
  onChange,
}: PhoneInputProps) {
  const [open, setOpen] = useState(false)
  const current = phoneCountry(country)

  return (
    <div className="flex">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`Mã quốc gia: ${current.name} +${current.dial}`}
            className="flex h-9 shrink-0 items-center gap-1 rounded-l-lg border border-r-0 border-input bg-stone-50 px-2 text-sm outline-none hover:bg-stone-100 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="text-base leading-none">{current.flag}</span>
            <span className="tabular-nums">+{current.dial}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="max-h-60 w-60 gap-0.5 overflow-y-auto p-1"
        >
          {PHONE_COUNTRIES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                onCountryChange(item.code)
                // Cắt lại số đang nhập theo giới hạn của nước mới
                onChange(sanitizePhone(value, item.code))
                setOpen(false)
              }}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-[#1f4d3a]/10",
                item.code === country && "bg-[#1f4d3a]/10 font-semibold"
              )}
            >
              <span className="text-base leading-none">{item.flag}</span>
              <span className="flex-1 truncate">{item.name}</span>
              <span className="text-stone-500 tabular-nums">+{item.dial}</span>
              <Check
                className={cn(
                  "h-3.5 w-3.5 text-[#1f4d3a]",
                  item.code !== country && "invisible"
                )}
              />
            </button>
          ))}
        </PopoverContent>
      </Popover>
      <Input
        id={id}
        className="h-9 min-w-0 rounded-l-none bg-white text-sm"
        type="tel"
        inputMode="numeric"
        placeholder={country === "VN" ? "0912345678" : "Số điện thoại"}
        value={value}
        onChange={(e) => onChange(sanitizePhone(e.target.value, country))}
      />
    </div>
  )
}
