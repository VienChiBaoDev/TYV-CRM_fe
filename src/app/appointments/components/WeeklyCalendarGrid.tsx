import { format, isBefore, startOfDay } from "date-fns"

import { Badge } from "@/components/ui/badge"

import { Card, CardContent } from "@/components/ui/card"

import { cn } from "@/lib/utils"

import type { Appointment } from "@/app/appointments/services/appointmentService"

import { formatDayHeader, getWeekDays, isSameDay } from "../utils/week-range"

import { buildAppointmentTimeSlots } from "../utils/time-slots"

import { groupAppointmentsByDay } from "../utils/appointment-position"

import { APPOINTMENT_CALENDAR_HOUR_RANGE } from "../utils/calendar-hour-range"

import {
  CALENDAR_APPOINTMENT_HOUR_ROW_CLASS,
  CALENDAR_DAY_HEADER_CLASS,
} from "../constants/calendar"

import { calendarGridStyle } from "../utils/calendar-grid-style"

import { getDoctorColor } from "../utils/doctor-colors"

import { DayTimeColumn } from "./DayTimeColumn"

import { WeeklyCalendarSkeleton } from "./WeeklyCalendarSkeleton"

interface WeeklyCalendarGridProps {
  anchorDate: Date

  /** Có thì xem riêng hôm nay, mỗi bác sĩ một cột; không thì xem cả tuần của anchorDate */
  doctorColumns?: DoctorColumnInput[]

  appointments: Appointment[]

  /** Màu đã chọn của từng bác sĩ (theo id) để tô thẻ lịch hẹn. */
  doctorColorById?: ReadonlyMap<string, string>

  loading: boolean

  showDoctor?: boolean

  onSlotClick: (
    day: Date,
    hour: number,
    minute: number,
    doctorId?: string
  ) => void

  onAppointmentClick: (appointment: Appointment) => void

  className?: string
}

interface DoctorColumnInput {
  id: string
  name: string
  color?: string | null
}

const UNASSIGNED_DOCTOR: DoctorColumnInput = { id: "", name: "Chưa phân công" }

interface CalendarColumn {
  key: string
  day: Date
  doctorId?: string
  header: React.ReactNode
  appointments: Appointment[]
  isToday: boolean
  isPast: boolean
}

export function WeeklyCalendarGrid({
  anchorDate,

  doctorColumns,

  appointments,

  doctorColorById,

  loading,

  showDoctor = false,

  onSlotClick,

  onAppointmentClick,

  className,
}: WeeklyCalendarGridProps) {
  const now = new Date()
  const timeSlots = buildAppointmentTimeSlots()
  const columns = doctorColumns
    ? buildDoctorColumns(doctorColumns, appointments, now)
    : buildDayColumns(anchorDate, appointments, now)
  const gridStyle = calendarGridStyle(
    columns.length,
    doctorColumns ? 200 : 120
  )

  return (
    <Card
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden py-0",
        className
      )}
    >
      <CardContent className="flex h-full min-h-0 flex-1 flex-col overflow-hidden p-0">
        <div className="h-full overflow-x-auto overflow-y-auto">
          {loading ? (
            <WeeklyCalendarSkeleton />
          ) : (
            <div
              className={cn(
                "grid w-full",
                !doctorColumns && "min-w-[900px]"
              )}
              style={gridStyle}
            >
              <div className="sticky left-0 z-20 border-r border-b border-border bg-muted" />

              {columns.map((column) => (
                <div
                  key={column.key}
                  className={cn(
                    "sticky top-0 z-10 border-r border-b border-border bg-muted text-center text-xs font-semibold",
                    CALENDAR_DAY_HEADER_CLASS,
                    column.isToday &&
                      !doctorColumns &&
                      "border-b-2 border-b-primary bg-primary/10 text-primary",
                    column.isPast && "text-muted-foreground"
                  )}
                >
                  {column.header}
                </div>
              ))}

              <div className="sticky left-0 z-10 row-start-2 flex h-full min-h-0 flex-col border-r border-border bg-muted">
                {timeSlots.map((slot) => (
                  <div
                    key={slot.label}
                    className={cn(
                      "flex items-start border-b border-border px-2 pt-1.5 text-[11px] font-medium text-foreground",
                      CALENDAR_APPOINTMENT_HOUR_ROW_CLASS
                    )}
                  >
                    {slot.label}
                  </div>
                ))}
              </div>

              {columns.map((column) => (
                <DayTimeColumn
                  key={column.key}
                  className="row-start-2"
                  day={column.day}
                  slots={timeSlots}
                  hourRange={APPOINTMENT_CALENDAR_HOUR_RANGE}
                  appointments={column.appointments}
                  isToday={column.isToday && !doctorColumns}
                  now={now}
                  showDoctor={showDoctor && !doctorColumns}
                  doctorColorById={doctorColorById}
                  detailed={!!doctorColumns}
                  onSlotClick={(hour, minute) =>
                    onSlotClick(column.day, hour, minute, column.doctorId)
                  }
                  onAppointmentClick={onAppointmentClick}
                />
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function buildDayColumns(
  anchorDate: Date,
  appointments: Appointment[],
  now: Date
): CalendarColumn[] {
  const dayMap = groupAppointmentsByDay(appointments)
  return getWeekDays(anchorDate).map((day) => {
    const isToday = isSameDay(day, now)
    return {
      key: day.toISOString(),
      day,
      header: (
        <>
          <div>{formatDayHeader(day)}</div>
          {isToday ? (
            <Badge className="mt-0.5 border-primary/20 bg-primary text-primary-foreground">
              Hôm nay
            </Badge>
          ) : null}
        </>
      ),
      appointments: dayMap.get(format(day, "yyyy-MM-dd")) ?? [],
      isToday,
      isPast: !isToday && isBefore(day, startOfDay(now)),
    }
  })
}

function buildDoctorColumns(
  doctors: DoctorColumnInput[],
  appointments: Appointment[],
  now: Date
): CalendarColumn[] {
  const known = new Set(doctors.map((doctor) => doctor.id))
  const hasUnassigned = appointments.some(
    (item) => !item.doctorId || !known.has(item.doctorId)
  )
  const list = hasUnassigned ? [...doctors, UNASSIGNED_DOCTOR] : doctors
  return list.map((doctor) => {
    const own = appointments.filter((item) =>
      doctor.id
        ? item.doctorId === doctor.id
        : !item.doctorId || !known.has(item.doctorId)
    )
    return {
      key: doctor.id || "unassigned",
      day: now,
      doctorId: doctor.id || undefined,
      header: (
        <div className="flex items-center justify-center gap-1.5">
          {doctor.id ? (
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: getDoctorColor(doctor.name, doctor.color),
              }}
              aria-hidden
            />
          ) : null}
          <span className="truncate">{doctor.name}</span>
          <span className="font-normal text-muted-foreground tabular-nums">
            ({own.length})
          </span>
        </div>
      ),
      appointments: own,
      isToday: true,
      isPast: false,
    }
  })
}
