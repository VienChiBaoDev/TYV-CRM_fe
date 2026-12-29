import { format, isValid } from "date-fns"
import { vi } from "date-fns/locale"

/** Hiển thị: 26/06/2026 */
export const VI_DATE_FORMAT = "dd/MM/yyyy"

/** Hiển thị: 26/06/2026 09:30 */
export const VI_DATETIME_FORMAT = "dd/MM/yyyy HH:mm"

/** Giá trị form/API: 2026-06-26 */
export const ISO_DATE_FORMAT = "yyyy-MM-dd"

/** Giá trị form datetime local: 2026-06-26T09:30 */
export const FORM_DATETIME_FORMAT = "yyyy-MM-dd'T'HH:mm"

/** BE display: `09:30 26-06-2026` */
export const BE_DISPLAY_DATETIME_FORMAT = "HH:mm dd-MM-yyyy"

/** Việt Nam UTC+7 — luôn hiển thị giờ VN, không phụ thuộc TZ trình duyệt. */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000

export const VI_WEEK_STARTS_ON = 1 as const

export const DEFAULT_CLINIC_START_HOUR = 7
export const DEFAULT_CLINIC_END_HOUR = 18
export const DEFAULT_SLOT_MINUTES = 30

export interface TimeSlotOption {
  hour: number
  minute: number
  label: string
  value: string
}

function pad2(value: number): string {
  return String(value).padStart(2, "0")
}

function vnWallClock(date: Date): {
  year: number
  month: number
  day: number
  hours: number
  minutes: number
} {
  const vn = new Date(date.getTime() + VN_OFFSET_MS)
  return {
    year: vn.getUTCFullYear(),
    month: vn.getUTCMonth() + 1,
    day: vn.getUTCDate(),
    hours: vn.getUTCHours(),
    minutes: vn.getUTCMinutes(),
  }
}

function instantFromVnWall(
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number
): Date {
  return new Date(
    Date.UTC(year, month - 1, day, hours, minutes, 0, 0) - VN_OFFSET_MS
  )
}

function parseBeDisplayDatetime(value: string): Date | undefined {
  const match = /^(\d{2}):(\d{2}) (\d{2})-(\d{2})-(\d{4})$/.exec(value.trim())
  if (!match) return undefined
  const hours = Number(match[1])
  const minutes = Number(match[2])
  const day = Number(match[3])
  const month = Number(match[4])
  const year = Number(match[5])
  const date = instantFromVnWall(year, month, day, hours, minutes)
  return isValid(date) ? date : undefined
}

/**Hàm này dùng để tạo các time slot cho lịch làm việc.*/
export function buildClinicTimeSlotOptions(
  startHour = DEFAULT_CLINIC_START_HOUR,
  endHour = DEFAULT_CLINIC_END_HOUR,
  stepMinutes = DEFAULT_SLOT_MINUTES
): TimeSlotOption[] {
  const slots: TimeSlotOption[] = []

  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += stepMinutes) {
      const label = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
      slots.push({ hour, minute, label, value: label })
    }
  }

  return slots
}

export function parseDisplayDatetime(value: string): Date | undefined {
  if (!value) return undefined

  const fromBe = parseBeDisplayDatetime(value)
  if (fromBe) return fromBe

  const fromForm = parseFormDatetime(value)
  if (fromForm) return fromForm

  const fromIso = new Date(value)
  return isValid(fromIso) ? fromIso : undefined
}

function formatVnDate(instant: Date): string {
  const { day, month, year } = vnWallClock(instant)
  return `${pad2(day)}/${pad2(month)}/${year}`
}

function formatVnDatetime(instant: Date): string {
  const { day, month, year, hours, minutes } = vnWallClock(instant)
  return `${pad2(day)}/${pad2(month)}/${year} ${pad2(hours)}:${pad2(minutes)}`
}

/** BE display: `09:30 26-06-2026` */
export function formatBeDisplayDatetime(date: Date): string {
  const { hours, minutes, day, month, year } = vnWallClock(date)
  return `${pad2(hours)}:${pad2(minutes)} ${pad2(day)}-${pad2(month)}-${year}`
}

export function formatDateVi(input: Date | string): string {
  const date = typeof input === "string" ? parseDisplayDatetime(input) : input
  if (!date || !isValid(date)) return ""
  return formatVnDate(date)
}

export function formatDatetimeVi(input: Date | string): string {
  const date = typeof input === "string" ? parseDisplayDatetime(input) : input
  if (!date || !isValid(date)) return ""
  return formatVnDatetime(date)
}

export function formatIsoDateToVi(isoDate: string): string {
  const [year, month, day] = isoDate.split("-")
  if (!year || !month || !day) return isoDate
  return `${day}/${month}/${year}`
}

export function toIsoDate(date: Date): string {
  const { year, month, day } = vnWallClock(date)
  return `${year}-${pad2(month)}-${pad2(day)}`
}

export function parseIsoDate(isoDate: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const instant = instantFromVnWall(year, month, day, 0, 0)
  return isValid(instant) ? instant : undefined
}

export function toFormDatetimeValue(date: Date): string {
  const { year, month, day, hours, minutes } = vnWallClock(date)
  return `${year}-${pad2(month)}-${pad2(day)}T${pad2(hours)}:${pad2(minutes)}`
}

export function parseFormDatetime(value: string): Date | undefined {
  if (!value) return undefined

  const naive = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim())
  if (naive) {
    const year = Number(naive[1])
    const month = Number(naive[2])
    const day = Number(naive[3])
    const hours = Number(naive[4])
    const minutes = Number(naive[5])
    const instant = instantFromVnWall(year, month, day, hours, minutes)
    return isValid(instant) ? instant : undefined
  }

  const fromIso = new Date(value)
  return isValid(fromIso) ? fromIso : undefined
}

/** Form `yyyy-MM-dd'T'HH:mm` (giờ VN) → ISO UTC gửi API. */
export function formDatetimeToApiIso(value: string): string | undefined {
  const parsed = parseFormDatetime(value)
  return parsed ? parsed.toISOString() : undefined
}

export function combineDateAndTime(
  date: Date,
  hour: number,
  minute: number
): Date {
  const { year, month, day } = vnWallClock(date)
  return instantFromVnWall(year, month, day, hour, minute)
}

export function splitFormDatetime(value: string): {
  date: Date | undefined
  timeValue: string
} {
  const naive = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim())
  if (naive) {
    const year = Number(naive[1])
    const month = Number(naive[2])
    const day = Number(naive[3])
    const hours = Number(naive[4])
    const minutes = Number(naive[5])
    const instant = instantFromVnWall(year, month, day, hours, minutes)
    return {
      date: isValid(instant) ? instant : undefined,
      timeValue: `${naive[4]}:${naive[5]}`,
    }
  }

  const parsed = parseFormDatetime(value)
  if (!parsed) {
    return { date: undefined, timeValue: "09:00" }
  }

  const { hours, minutes } = vnWallClock(parsed)
  return {
    date: parsed,
    timeValue: `${pad2(hours)}:${pad2(minutes)}`,
  }
}

export function slotToFormDatetime(
  day: Date,
  hour: number,
  minute: number
): string {
  return toFormDatetimeValue(combineDateAndTime(day, hour, minute))
}

export function addMinutesToFormDatetime(
  value: string,
  minutes: number
): string {
  const parsed = parseFormDatetime(value)
  if (!parsed) return ""
  const next = new Date(parsed.getTime() + minutes * 60_000)
  return toFormDatetimeValue(next)
}

export function formatTimeVi(input: Date | string): string {
  const date = typeof input === "string" ? parseDisplayDatetime(input) : input
  if (!date || !isValid(date)) return ""
  const { hours, minutes } = vnWallClock(date)
  return `${pad2(hours)}:${pad2(minutes)}`
}

/** Phút trong ngày theo giờ VN (không phụ thuộc TZ máy). */
export function vnMinutesOfDay(input: Date | string): number | undefined {
  const date = typeof input === "string" ? parseDisplayDatetime(input) : input
  if (!date || !isValid(date)) return undefined
  const { hours, minutes } = vnWallClock(date)
  return hours * 60 + minutes
}

export function formatAppointmentTimeRangeVi(
  start: string,
  end: string
): string {
  return `${formatTimeVi(start)} – ${formatTimeVi(end)}`
}

/** BE display: `09:30 26-06-2026` → form ISO date `2026-06-26` */
export function parseDisplayDatetimeToIsoDate(value: string): string {
  if (!value) return ""
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value

  const parsed = parseDisplayDatetime(value)
  return parsed ? toIsoDate(parsed) : ""
}

/** Ngày lịch VN 00:00 → ISO UTC (đầu ngày VN). */
export function isoDateToApiDatetime(isoDate: string): string {
  const parsed = parseIsoDate(isoDate)
  return parsed ? parsed.toISOString() : `${isoDate}T00:00:00.000Z`
}

/** Ngày lịch VN 23:59:59.999 → ISO UTC (cuối ngày VN). */
export function isoDateToApiDatetimeEndOfDay(isoDate: string): string {
  const parsed = parseIsoDate(isoDate)
  if (!parsed) return `${isoDate}T23:59:59.999Z`
  return new Date(parsed.getTime() + 24 * 60 * 60 * 1000 - 1).toISOString()
}

/** Giữ cho chỗ còn dùng date-fns format theo calendar VN. */
export function formatWithViLocale(
  date: Date,
  pattern: string
): string {
  return format(date, pattern, { locale: vi })
}

export { vi as viLocale }