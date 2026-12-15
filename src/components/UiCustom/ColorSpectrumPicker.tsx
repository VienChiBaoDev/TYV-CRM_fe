import { useState } from "react"
import { HexColorPicker } from "react-colorful"

import { Input } from "@/components/ui/input"
import { normalizeHexColor } from "@/lib/color"
import { cn } from "@/lib/utils"

/** Màu hiện trên dải khi chưa chọn; chưa tính là giá trị cho tới khi người dùng kéo. */
const PLACEHOLDER_COLOR = "#3b82f6"

interface ColorSpectrumPickerProps {
  /** "#rrggbb", hoặc chuỗi rỗng khi chưa chọn. */
  value: string
  onChange: (hex: string) => void
  invalid?: boolean
  className?: string
}

/** Chọn màu trên dải RGB (react-colorful) kèm ô nhập mã hex. */
export function ColorSpectrumPicker({
  value,
  onChange,
  invalid = false,
  className,
}: ColorSpectrumPickerProps) {
  // Ô hex giữ chuỗi đang gõ dở; chỉ báo ra ngoài khi đủ 6 ký tự hợp lệ.
  const [hexDraft, setHexDraft] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  if (value !== syncedValue) {
    setSyncedValue(value)
    setHexDraft(value)
  }

  function handleHexChange(text: string) {
    setHexDraft(text)
    const hex = normalizeHexColor(text)
    if (hex) {
      setSyncedValue(hex)
      onChange(hex)
    }
  }

  return (
    <div className={cn("space-y-2.5", className)}>
      <HexColorPicker
        color={value || PLACEHOLDER_COLOR}
        onChange={onChange}
        style={{ width: "100%", height: 160 }}
      />

      <div className="flex items-center gap-2">
        <span
          className={cn(
            "size-8 shrink-0 rounded-md border border-input",
            !value && "border-dashed"
          )}
          style={value ? { backgroundColor: value } : undefined}
          aria-hidden
        />
        <Input
          value={hexDraft}
          onChange={(event) => handleHexChange(event.target.value)}
          placeholder="#RRGGBB"
          maxLength={7}
          aria-label="Mã màu hex"
          aria-invalid={invalid || undefined}
          className="w-32 font-mono uppercase"
        />
      </div>
    </div>
  )
}
