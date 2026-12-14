import type { BulkFormValues } from "../schemas/staff-shift-form"
import {
  STAFF_SHIFT_TYPES,
  type StaffShiftType,
} from "../services/staffShiftService"

export const STAFF_SHIFT_TYPE_LABELS: Record<StaffShiftType, string> = {
  WORK: "Ca làm",
  OFF: "Nghỉ",
}

export const STAFF_SHIFT_STYLES: Record<StaffShiftType, string> = {
  WORK: "border-emerald-200 bg-emerald-50 text-emerald-900",
  OFF: "border-slate-200 bg-slate-100 text-slate-600",
}

/** Thứ theo Date.getDay(): 1=T2 ... 0=CN. */
export const WEEKDAYS = [
  { value: 1, label: "T2" },
  { value: 2, label: "T3" },
  { value: 3, label: "T4" },
  { value: 4, label: "T5" },
  { value: 5, label: "T6" },
  { value: 6, label: "T7" },
  { value: 0, label: "CN" },
]

/** Phạm vi áp dụng. */
export const SCOPE_OPTIONS = [
  { value: "week", label: "Cả tuần đang xem" },
  { value: "month", label: "Cả tháng đang xem" },
] as const

/** Loại ca làm. */
export const SHIFT_TYPE_OPTIONS = STAFF_SHIFT_TYPES.map((value) => ({
  value,
  label: STAFF_SHIFT_TYPE_LABELS[value],
}))

/** Ca sáng + ca chiều mặc định. */
export const DEFAULT_SLOTS = [
  { startTime: "08:00", endTime: "12:00" },
  { startTime: "13:30", endTime: "17:30" },
]

/** Giá trị mặc định. */
export const DEFAULT_VALUES: BulkFormValues = {
  scope: "week",
  weekdays: [1, 2, 3, 4, 5, 6],
  slots: DEFAULT_SLOTS,
  type: "WORK",
  note: "",
}
