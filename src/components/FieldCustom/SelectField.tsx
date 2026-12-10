import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Radix Select không nhận value rỗng nên dùng giá trị thay thế cho "chưa chọn"
const EMPTY = "__empty__"

interface SelectFieldProps {
  id?: string
  /** "" = chưa chọn */
  value: string
  onChange: (next: string) => void
  options: readonly { value: string; label: string }[]
  /** Hiện khi chưa chọn, không nằm trong danh sách */
  placeholder?: string
  /** Có thì thêm một dòng đầu danh sách để bỏ chọn (về "") */
  emptyLabel?: string
  className?: string
}

/** Select không gắn react-hook-form, dùng cho form giữ state bằng useState. */
export function SelectField({
  id,
  value,
  onChange,
  options,
  placeholder,
  emptyLabel,
  className,
}: SelectFieldProps) {
  return (
    <Select
      value={value || (emptyLabel ? EMPTY : "")}
      onValueChange={(next) => onChange(next === EMPTY ? "" : next)}
    >
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {emptyLabel && <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
