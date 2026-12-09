import { Edit, Plus } from "lucide-react"
import {
  REMINDER_DAYS_OPTIONS,
  TREATMENT_STATUS_OPTIONS,
} from "@/app/medical-records/constants/visit-form"

export const MODAL_CONFIG = {
  add: {
    icon: Plus,
    title: "Thêm lượt khám mới",
    submitLabel: "Lưu phiếu khám",
  },
  edit: {
    icon: Edit,
    title: "Cập nhật thông tin lần khám",
    submitLabel: "Lưu cập nhật",
  },
} as const

export const fieldLabelClassName =
  "block text-[11px] font-bold text-slate-500 uppercase"

export const selectTriggerClassName = "mt-1 h-8 w-full text-xs shadow-xs"

export const longTextareaClassName =
  "border-slate-255 mt-1 min-h-[100px] w-full resize-y rounded-lg border px-3 py-1.5 text-xs whitespace-pre-wrap focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"

export const VISIT_MODE_OPTIONS = [
  { value: "Trực tiếp", label: "Trực tiếp" },
  { value: "Online", label: "Online (Khám xa)" },
] as const

export const REMINDER_OPTIONS = REMINDER_DAYS_OPTIONS.map((days) => ({
  value: String(days),
  label: `${days} ngày trước`,
}))

export const TREATMENT_OPTIONS = TREATMENT_STATUS_OPTIONS.map((status) => ({
  value: status,
  label: status,
}))

export function resolveLocationValue(
  location: string | undefined,
  options: readonly { value: string; label: string }[]
): string {
  const match = options.find((option) => option.value === location)
  return match?.value ?? options[0]?.value ?? location ?? ""
}

export function buildSelectOptionsWithCurrent(
  options: readonly { value: string; label: string }[],
  currentValue: string | undefined
) {
  const trimmed = currentValue?.trim()
  if (!trimmed || options.some((option) => option.value === trimmed)) {
    return options
  }

  return [{ value: trimmed, label: trimmed }, ...options]
}

export const visitInputClassName =
  "border-slate-250 mt-1 w-full rounded-lg border px-3 py-1.5 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
