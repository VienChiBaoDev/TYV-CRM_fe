import { SLOT_MINUTES } from "../constants/calendar"
import {
  APPOINTMENT_CALENDAR_HOUR_RANGE,
  type CalendarHourRange,
} from "./calendar-hour-range"
import { DAY_END_HOUR, DAY_START_HOUR } from "../constants/calendar"
import {
  buildClinicTimeSlotOptions,
  slotToFormDatetime,
  splitFormDatetime,
  toFormDatetimeValue,
  parseFormDatetime,
} from "@/lib/date-vi"

export interface TimeSlot {
  hour: number
  minute: number
  label: string
}

/** Ô giờ lưới lịch hẹn (mặc định 07:00–24:00). */
export function buildAppointmentTimeSlots(
  hourRange: CalendarHourRange = APPOINTMENT_CALENDAR_HOUR_RANGE
): TimeSlot[] {
  return buildClinicTimeSlotOptions(
    hourRange.startHour,
    hourRange.endHour,
    SLOT_MINUTES
  ).map(({ hour, minute, label }) => ({ hour, minute, label }))
}

/** Ô giờ ca làm việc nhân sự (07:00–18:00). */
export function buildTimeSlots(): TimeSlot[] {
  return buildClinicTimeSlotOptions(
    DAY_START_HOUR,
    DAY_END_HOUR,
    SLOT_MINUTES
  ).map(({ hour, minute, label }) => ({ hour, minute, label }))
}

export function slotToDatetimeLocal(
  day: Date,
  hour: number,
  minute: number
): string {
  return slotToFormDatetime(day, hour, minute)
}

export function toDatetimeLocalValue(iso: string): string {
  const parsed = parseFormDatetime(iso)
  return parsed ? toFormDatetimeValue(parsed) : ""
}

export { SLOT_MINUTES, splitFormDatetime }
