import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { ClinicalFormState } from "./clinical-form"

export type SetClinicalField = <K extends keyof ClinicalFormState>(
  key: K,
  value: ClinicalFormState[K]
) => void

export interface SectionProps {
  form: ClinicalFormState
  setField: SetClinicalField
}

export function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <Card size="sm">
      <CardHeader className="flex items-baseline justify-between gap-2">
        <CardTitle role="heading" aria-level={3} className="font-bold">
          {title}
        </CardTitle>
        {hint && (
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function Field({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <Label
      className={cn(
        "min-w-0 flex-col items-stretch gap-1 font-normal",
        className
      )}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </Label>
  )
}

// Radix Select không nhận value rỗng nên dùng giá trị thay thế cho "chưa chọn"
const EMPTY = "__empty__"

/** Select có một lựa chọn "trống" để bỏ chọn; value "" nghĩa là chưa chọn. */
export function ClearableSelect({
  value,
  onChange,
  emptyLabel,
  options,
}: {
  value: string
  onChange: (next: string) => void
  emptyLabel: string
  options: readonly { value: string; label: string }[]
}) {
  return (
    <Select
      value={value || EMPTY}
      onValueChange={(next) => onChange(next === EMPTY ? "" : next)}
    >
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Một dãy nút chọn nhiều giá trị (chip). */
export function ChipGroup({
  options,
  value,
  onChange,
}: {
  options: readonly string[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const selected = value.includes(option)
        return (
          <Button
            key={option}
            type="button"
            size="xs"
            variant={selected ? "default" : "outline"}
            aria-pressed={selected}
            onClick={() =>
              onChange(
                selected
                  ? value.filter((item) => item !== option)
                  : [...value, option]
              )
            }
            className="rounded-full px-3 font-normal"
          >
            {option}
          </Button>
        )
      })}
    </div>
  )
}

/** Chọn một trong nhiều; bấm lại giá trị đang chọn để bỏ chọn. */
export function Segmented({
  options,
  value,
  onChange,
  tone = "neutral",
}: {
  options: readonly string[]
  value: string
  onChange: (next: string) => void
  tone?: "neutral" | "safety"
}) {
  return (
    <div className="inline-flex rounded-lg bg-muted p-0.5">
      {options.map((option) => {
        const selected = value === option
        const selectedClass =
          tone === "safety" && option === "Có"
            ? "bg-amber-500 text-white hover:bg-amber-500 hover:text-white"
            : "bg-background text-foreground shadow-xs hover:bg-background"
        return (
          <Button
            key={option}
            type="button"
            size="xs"
            variant="ghost"
            aria-pressed={selected}
            onClick={() => onChange(selected ? "" : option)}
            className={cn(
              "px-2.5",
              selected ? selectedClass : "text-muted-foreground"
            )}
          >
            {option}
          </Button>
        )
      })}
    </div>
  )
}
