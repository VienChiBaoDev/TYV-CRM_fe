import { ColorSpectrumPicker } from "@/components/UiCustom/ColorSpectrumPicker"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  findDoctorUsingColor,
  type UsedDoctorColor,
} from "../utils/doctor-color"

interface DoctorColorFieldProps {
  value: string
  onChange: (hex: string) => void
  /** Màu của các bác sĩ khác (không gồm người đang sửa). */
  usedColors: UsedDoctorColor[]
}

export function DoctorColorField({
  value,
  onChange,
  usedColors,
}: DoctorColorFieldProps) {
  const owner = value ? findDoctorUsingColor(value, usedColors) : undefined

  return (
    <div className="space-y-1.5">
      <Label>
        Màu trên lịch hẹn <span className="text-destructive">*</span>
      </Label>
      <div className="grid gap-4 rounded-md border border-gray-200 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)]">
        <ColorSpectrumPicker
          value={value}
          onChange={onChange}
          invalid={Boolean(owner)}
        />

        {/* Cao bằng ô chọn màu (màn rộng) hoặc cố định (màn hẹp): nhiều bác sĩ thì cuộn bên trong, không đẩy form dài ra. */}
        <div className="relative h-44 sm:h-auto">
          <div className="absolute inset-0 flex flex-col gap-1.5">
            <p className="shrink-0 text-xs font-medium text-slate-600">
              Màu bác sĩ khác đang dùng
              {usedColors.length > 0 ? ` (${usedColors.length})` : ""}
            </p>
            {usedColors.length === 0 ? (
              <p className="text-xs text-slate-400">Chưa có</p>
            ) : (
              <ScrollArea className="min-h-0 flex-1">
                <div className="flex flex-wrap gap-1.5 pr-3">
                  {usedColors.map((item) => (
                    <Badge
                      key={item.color}
                      variant="outline"
                      title={item.color}
                      className="max-w-full font-normal"
                    >
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden
                      />
                      <span className="truncate">{item.fullName}</span>
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </div>
      </div>
      {owner ? (
        <p className="text-xs text-destructive">
          Màu này đã dùng cho {owner.fullName}, vui lòng chọn màu khác.
        </p>
      ) : !value ? (
        <p className="text-xs text-slate-500">
          Kéo trên dải màu hoặc nhập mã hex. Mỗi bác sĩ một màu riêng.
        </p>
      ) : null}
    </div>
  )
}
