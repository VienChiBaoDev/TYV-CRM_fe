import { format } from "date-fns"

import type { Appointment } from "@/app/appointments/services/appointmentService"

import { cn } from "@/lib/utils"

import { layoutAppointmentsForDay } from "../utils/appointment-position"

import { CALENDAR_APPOINTMENT_HOUR_ROW_CLASS } from "../constants/calendar"

import {
  CALENDAR_COLUMN_BODY_MIN_HEIGHT,
  calendarBlockStyle,
} from "../utils/calendar-grid-style"

import type { CalendarHourRange } from "../utils/calendar-hour-range"

import type { TimeSlot } from "../utils/time-slots"

import { AppointmentCard } from "./AppointmentCard"

import { TimeSlotCell } from "./TimeSlotCell"

const LANE_GAP_PX = 2

interface DayTimeColumnProps {
  day: Date
  slots: TimeSlot[]
  hourRange: CalendarHourRange
  appointments: Appointment[]
  isToday: boolean
  now: Date
  showDoctor?: boolean
  /** Màu đã chọn của từng bác sĩ (theo id). */
  doctorColorById?: ReadonlyMap<string, string>
  detailed?: boolean
  className?: string
  onSlotClick: (hour: number, minute: number) => void
  onAppointmentClick: (appointment: Appointment) => void
}

export function DayTimeColumn({
  day,
  slots,
  hourRange,
  appointments,
  isToday,
  now,
  showDoctor = false,
  doctorColorById,
  detailed = false,
  className,
  onSlotClick,
  onAppointmentClick,
}: DayTimeColumnProps) {
  const dayKey = format(day, "yyyy-MM-dd")
  const layouts = layoutAppointmentsForDay(appointments, hourRange)

  return (
    <div
      className={cn(
        "relative flex h-full min-h-0 flex-col border-r border-border",
        isToday && "bg-primary/[0.07]",
        className
      )}
      style={{ minHeight: CALENDAR_COLUMN_BODY_MIN_HEIGHT }}
    >
      <div className="flex h-full min-h-0 flex-col">
        {slots.map((slot) => {
          const slotDate = new Date(day)
          slotDate.setHours(slot.hour, slot.minute, 0, 0)

          return (
            <TimeSlotCell
              key={`${dayKey}-${slot.label}`}
              isPast={slotDate < now}
              rowClassName={CALENDAR_APPOINTMENT_HOUR_ROW_CLASS}
              onEmptyClick={() => onSlotClick(slot.hour, slot.minute)}
            />
          )
        })}
      </div>

      <div className="pointer-events-none absolute inset-0 z-20 px-0.5">
        {layouts.map((layout) => (
          <div
            key={layout.appointment.id}
            className="pointer-events-auto absolute overflow-hidden"
            style={calendarBlockStyle(
              layout.topPercent,
              layout.heightPercent,
              layout.leftPercent,
              layout.widthPercent,
              LANE_GAP_PX
            )}
          >
            <AppointmentCard
              appointment={layout.appointment}
              variant="overlay"
              showDoctor={showDoctor}
              doctorColor={
                layout.appointment.doctorId
                  ? doctorColorById?.get(layout.appointment.doctorId)
                  : undefined
              }
              detailed={detailed}
              onClick={() => onAppointmentClick(layout.appointment)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
