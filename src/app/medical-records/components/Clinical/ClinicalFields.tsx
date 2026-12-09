import type { ReactNode } from "react"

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

export const CONTROL_CLASS =
  "h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:bg-slate-50 disabled:text-slate-500"

export function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
      </div>
      {children}
    </section>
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
    <label className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className="text-xs text-slate-500">{label}</span>
      {children}
    </label>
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
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() =>
              onChange(
                selected
                  ? value.filter((item) => item !== option)
                  : [...value, option]
              )
            }
            className={cn(
              "rounded-full border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed",
              selected
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-slate-200 bg-white text-slate-600 enabled:hover:bg-slate-50"
            )}
          >
            {option}
          </button>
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
    <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
      {options.map((option) => {
        const selected = value === option
        const selectedClass =
          tone === "safety" && option === "Có"
            ? "bg-amber-500 text-white"
            : "bg-white text-slate-900 shadow-xs"
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? "" : option)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed",
              selected
                ? selectedClass
                : "text-slate-500 enabled:hover:text-slate-800"
            )}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
