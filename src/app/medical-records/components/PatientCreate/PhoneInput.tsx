import { Check, ChevronDown } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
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
} from "@/app/medical-records/utils/phone"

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
          <Button
            type="button"
            variant="outline"
            size="lg"
            aria-label={`Mã quốc gia: ${current.name} +${current.dial}`}
            className="gap-1 rounded-r-none border-r-0 border-input bg-muted/50 px-2 font-normal"
          >
            <span className="text-base leading-none">{current.flag}</span>
            <span className="tabular-nums">+{current.dial}</span>
            <ChevronDown className="size-3.5 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-60 p-0">
          <Command>
            <CommandList className="max-h-60">
              <CommandGroup>
                {PHONE_COUNTRIES.map((item) => (
                  <CommandItem
                    key={item.code}
                    value={item.code}
                    onSelect={() => {
                      onCountryChange(item.code)
                      // Cắt lại số đang nhập theo giới hạn của nước mới
                      onChange(sanitizePhone(value, item.code))
                      setOpen(false)
                    }}
                    className={cn(item.code === country && "font-semibold")}
                  >
                    <span className="text-base leading-none">{item.flag}</span>
                    <span className="flex-1 truncate">{item.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      +{item.dial}
                    </span>
                    <Check
                      className={cn(
                        "size-3.5 text-[#1f4d3a]",
                        item.code !== country && "invisible"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Input
        id={id}
        className="h-9 min-w-0 rounded-l-none bg-white"
        type="tel"
        inputMode="numeric"
        placeholder={country === "VN" ? "0912345678" : "Số điện thoại"}
        value={value}
        onChange={(e) => onChange(sanitizePhone(e.target.value, country))}
      />
    </div>
  )
}
