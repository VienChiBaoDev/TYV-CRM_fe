import { APPOINTMENT_GRID_END_HOUR, DAY_START_HOUR } from "../constants/calendar"

export interface CalendarHourRange {
  startHour: number
  /** Giờ kết thúc lưới (exclusive): ô cuối bắt đầu lúc `endHour - 1`. */
  endHour: number
}

/** Lưới lịch hẹn luôn 07:00–24:00; cuộn dọc để xem ca tối. */
export const APPOINTMENT_CALENDAR_HOUR_RANGE: CalendarHourRange = {
  startHour: DAY_START_HOUR,
  endHour: APPOINTMENT_GRID_END_HOUR,
}