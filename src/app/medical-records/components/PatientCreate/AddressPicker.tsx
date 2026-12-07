import { useQuery } from "@tanstack/react-query"
import { ChevronDown, MapPin, X } from "lucide-react"
import { useState } from "react"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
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
  composeAddress,
  provincesQueryOptions,
  removeAccents,
  wardsQueryOptions,
} from "./address"
import type { PatientFormState, SetPatientField } from "./patientForm"

const CHIP_CLASS =
  "flex max-w-full items-center gap-1 rounded-md bg-[#1f4d3a]/10 px-2 py-1 text-xs font-semibold text-[#1f4d3a] hover:bg-[#1f4d3a]/20"

interface AddressPickerProps {
  id: string
  form: PatientFormState
  setField: SetPatientField
}

/** Một ô địa chỉ: chọn tỉnh/thành → phường/xã → ghi số nhà trong cùng một khung. */
export function AddressPicker({ id, form, setField }: AddressPickerProps) {
  const [open, setOpen] = useState(false)
  const provinces = useQuery(provincesQueryOptions())
  const wards = useQuery(wardsQueryOptions(form.province?.code))
  const address = composeAddress(form)

  const step = !form.province ? "province" : !form.ward ? "ward" : "done"
  const list = step === "province" ? provinces : wards
  const stepLabel = step === "province" ? "tỉnh/thành phố" : "phường/xã"

  const clearProvince = () => {
    setField("province", null)
    setField("ward", "")
  }

  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          title={address}
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <MapPin className="h-4 w-4 shrink-0 text-[#1f4d3a]" />
          <span className={cn("truncate", !address && "text-muted-foreground")}>
            {address || "Chọn địa chỉ"}
          </span>
          <ChevronDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-2 p-2">
        {form.province && (
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={clearProvince}
              className={CHIP_CLASS}
            >
              <span className="truncate">{form.province.name}</span>
              <X className="h-3 w-3 shrink-0" />
            </button>
            {form.ward && (
              <button
                type="button"
                onClick={() => setField("ward", "")}
                className={CHIP_CLASS}
              >
                <span className="truncate">{form.ward}</span>
                <X className="h-3 w-3 shrink-0" />
              </button>
            )}
          </div>
        )}

        {step !== "done" && !list.isError && (
          // key: sang bước mới thì xoá chữ đang tìm
          <Command
            key={step}
            className="rounded-md border border-stone-200"
            filter={(item, search) =>
              removeAccents(item).includes(removeAccents(search)) ? 1 : 0
            }
          >
            <CommandInput placeholder={`Tìm ${stepLabel}...`} className="h-9" />
            <CommandList className="max-h-48">
              <CommandEmpty>
                {list.isLoading ? "Đang tải..." : "Không có kết quả"}
              </CommandEmpty>
              <CommandGroup>
                {(list.data ?? []).map((unit) => (
                  <CommandItem
                    key={unit.code}
                    value={unit.name}
                    onSelect={() => {
                      if (step === "province") {
                        setField("province", {
                          code: unit.code,
                          name: unit.name,
                        })
                      } else {
                        setField("ward", unit.name)
                      }
                    }}
                  >
                    {unit.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        )}

        {list.isError && step !== "done" && (
          <p className="text-xs text-red-600">
            Không tải được danh sách. Bạn có thể ghi đầy đủ địa chỉ vào ô bên
            dưới.
          </p>
        )}

        <Input
          aria-label="Số nhà, đường"
          className="h-9 text-sm"
          placeholder="Số nhà, đường (không bắt buộc)"
          value={form.street}
          onChange={(e) => setField("street", e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setOpen(false)
          }}
        />

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              clearProvince()
              setField("street", "")
            }}
            className="text-xs text-stone-500 hover:underline"
          >
            Xoá
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md bg-[#1f4d3a] px-3 py-1 text-xs font-semibold text-white hover:bg-[#1f4d3a]/90"
          >
            Xong
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
