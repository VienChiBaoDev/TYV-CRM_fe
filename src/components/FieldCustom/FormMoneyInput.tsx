import type { Control, FieldPath, FieldValues } from "react-hook-form"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { cn } from "@/lib/utils"

import { MoneyInput } from "./MoneyInput"

interface FormMoneyInputProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  className?: string
  labelClassName?: string
  inputClassName?: string
  disabled?: boolean
  required?: boolean
  min?: number
  max?: number
  placeholder?: string
}

export function FormMoneyInput<T extends FieldValues>({
  control,
  name,
  label,
  className,
  labelClassName,
  inputClassName,
  disabled,
  required,
  min,
  max,
  placeholder,
}: FormMoneyInputProps<T>) {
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
          <FormControl>
            <MoneyInput
              name={field.name}
              ref={field.ref}
              disabled={disabled}
              min={min}
              max={max}
              placeholder={placeholder}
              className={cn(inputClassName)}
              value={Number(field.value) || 0}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}