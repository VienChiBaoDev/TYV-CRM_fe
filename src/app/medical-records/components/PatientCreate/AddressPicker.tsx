import { useQuery } from "@tanstack/react-query"
import { ChevronDown, MapPin, X } from "lucide-react"
import { useState } from "react"

import {
  provincesQueryOptions,
  wardsQueryOptions,
} from "@/app/medical-records/queries/vn-address-query"
import { Button } from "@/components/ui/button"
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
  removeAccents,
} from "@/app/medical-records/utils/address"
import type {
  PatientFormState,
  SetPatientField,
} from "@/app/medical-records/schemas/patient-create-form"

interface AddressPickerProps {
  id: string
  form: PatientFormState
  setField: SetPatientField
}

/** Chip đã chọn: bấm để bỏ chọn. */
function ChipButton({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      size="xs"
      variant="secondary"
      onClick={onClick}
      className="max-w-full bg-[#1f4d3a]/10 font-semibold text-[#1f4d3a] hover:bg-[#1f4d3a]/20"
    >
      <span className="truncate">{label}</span>
      <X />
    </Button>
  )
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
        <Button
          id={id}
          type="button"
          variant="outline"
          size="lg"
          title={address}
          className="w-full justify-start font-normal"
        >
          <MapPin className="text-[#1f4d3a]" />
          <span className={cn("truncate", !address && "text-muted-foreground")}>
            {address || "Chọn địa chỉ"}
          </span>
          <ChevronDown className="ml-auto opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-2 p-2">
        {form.province && (
          <div className="flex flex-wrap gap-1">
            <ChipButton label={form.province.name} onClick={clearProvince} />
            {form.ward && (
              <ChipButton
                label={form.ward}
                onClick={() => setField("ward", "")}
              />
            )}
          </div>
        )}

        {step !== "done" && !list.isError && (
          // key: sang bước mới thì xoá chữ đang tìm
          <Command
            key={step}
            className="rounded-md border"
            filter={(item, search) =>
              removeAccents(item).includes(removeAccents(search)) ? 1 : 0
            }
          >
            <CommandInput placeholder={`Tìm ${stepLabel}...`} />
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
          <p className="text-xs text-destructive">
            Không tải được danh sách. Bạn có thể ghi đầy đủ địa chỉ vào ô bên
            dưới.
          </p>
        )}

        <Input
          aria-label="Số nhà, đường"
          placeholder="Số nhà, đường (không bắt buộc)"
          value={form.street}
          onChange={(e) => setField("street", e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setOpen(false)
          }}
        />

        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => {
              clearProvince()
              setField("street", "")
            }}
            className="px-0 text-muted-foreground"
          >
            Xoá
          </Button>
          <Button
            type="button"
            size="xs"
            onClick={() => setOpen(false)}
            className="bg-[#1f4d3a] px-3 font-semibold text-white hover:bg-[#1f4d3a]/90"
          >
            Xong
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
