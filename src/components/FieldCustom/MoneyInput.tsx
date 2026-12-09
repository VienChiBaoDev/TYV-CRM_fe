import { forwardRef, useLayoutEffect, useRef, type ChangeEvent } from "react"

import {
  formatPriceInput,
  parsePriceInput,
} from "@/app/treatment-services/utils/format-price"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface MoneyInputProps extends Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type" | "inputMode"
> {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
}

function clampAmount(value: number, min: number, max?: number): number {
  let next = Math.max(min, value)
  if (max != null) next = Math.min(max, next)
  return next
}

function countDigitsBefore(text: string, caret: number): number {
  return text.slice(0, caret).replace(/\D/g, "").length
}

/** Vị trí con trỏ sau format — giữ đúng số chữ số đã gõ trước caret */
function caretIndexAfterFormat(
  formatted: string,
  digitsBeforeCaret: number
): number {
  if (digitsBeforeCaret <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) {
      seen++
      if (seen >= digitsBeforeCaret) return i + 1
    }
  }
  return formatted.length
}

export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(
  function MoneyInput(
    {
      value,
      onChange,
      min = 0,
      max,
      className,
      disabled,
      placeholder = "0",
      onBlur,
      ...props
    },
    ref
  ) {
    const inputRef = useRef<HTMLInputElement | null>(null)
    const pendingDigitsBeforeCaret = useRef<number | null>(null)

    const displayValue = formatPriceInput(value)

    useLayoutEffect(() => {
      const el = inputRef.current
      const digitsBefore = pendingDigitsBeforeCaret.current
      if (!el || digitsBefore == null) return

      const nextCaret = caretIndexAfterFormat(displayValue, digitsBefore)
      el.setSelectionRange(nextCaret, nextCaret)
      pendingDigitsBeforeCaret.current = null
    }, [displayValue, value])

    const setRefs = (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }
    /** Xử lý sự kiện onChange của input */
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const el = event.currentTarget
      const caret = el.selectionStart ?? 0
      const digitsBefore = countDigitsBefore(el.value, caret)

      const digits = event.target.value.replace(/\D/g, "")
      const parsed = parsePriceInput(digits)
      const next = clampAmount(parsed, min, max)

      pendingDigitsBeforeCaret.current = digitsBefore
      if (max != null && parsed > max) {
        pendingDigitsBeforeCaret.current = next > 0 ? String(next).length : 0
      }

      onChange(next)
    }

    return (
      <Input
        {...props}
        ref={setRefs}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        className={cn("text-right font-mono tabular-nums", className)}
        value={displayValue}
        onChange={handleChange}
        onBlur={onBlur}
      />
    )
  }
)
