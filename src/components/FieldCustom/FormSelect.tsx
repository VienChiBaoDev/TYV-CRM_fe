import type { Control, FieldPath, FieldValues } from "react-hook-form"

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface FormSelectOption {
  value: string
  label: string
  /** Hiện nhưng không chọn được (vd. phòng đã kín lịch). */
  disabled?: boolean
}

interface FormSelectProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  placeholder?: string
  options: readonly FormSelectOption[]
  className?: string
  labelClassName?: string
  triggerClassName?: string
  disabled?: boolean
  required?: boolean
  /** Dòng gợi ý dưới ô chọn. */
  description?: React.ReactNode
  /** Gọi sau khi field đã nhận giá trị mới, để cập nhật field khác. */
  onValueChange?: (value: string) => void
}

export function FormSelect<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  className,
  labelClassName,
  triggerClassName,
  disabled,
  required,
  description,
  onValueChange,
}: FormSelectProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel className={labelClassName}>
            {label}
            {required ? <span className="text-red-500">*</span> : null}
          </FormLabel>
          <Select
            onValueChange={(value) => {
              field.onChange(value)
              onValueChange?.(value)
            }}
            // "" chứ không phải undefined: undefined làm Radix tự giữ giá trị cũ khi form reset
            value={field.value ?? ""}
            disabled={disabled}
          >
            <FormControl>
              <SelectTrigger className={cn("w-full", triggerClassName)}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent
              position="popper"
              sideOffset={4}
              usePortal={false}
              onCloseAutoFocus={(event) => event.preventDefault()}
            >
              {options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
