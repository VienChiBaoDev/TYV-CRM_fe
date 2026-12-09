import type { Control, FieldPath, FieldValues } from "react-hook-form"

import { Checkbox } from "@/components/ui/checkbox"
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { cn } from "@/lib/utils"

interface FormCheckboxProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  className?: string
  labelClassName?: string
  disabled?: boolean
  /** Dòng gợi ý dưới ô tick (ví dụ lý do bị khoá). */
  description?: React.ReactNode
}

/** Ô tick gắn react-hook-form: giá trị boolean, có hiện lỗi của field. */
export function FormCheckbox<T extends FieldValues>({
  control,
  name,
  label,
  className,
  labelClassName,
  disabled,
  description,
}: FormCheckboxProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <div className="flex items-center gap-2">
            <FormControl>
              <Checkbox
                checked={Boolean(field.value)}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                disabled={disabled}
              />
            </FormControl>
            <FormLabel
              className={cn("font-normal text-slate-700", labelClassName)}
            >
              {label}
            </FormLabel>
          </div>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
