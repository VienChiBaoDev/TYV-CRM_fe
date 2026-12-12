import { format, isBefore, startOfDay } from "date-fns"

import { Badge } from "@/components/ui/badge"

import { Card, CardContent } from "@/components/ui/card"

import { cn } from "@/lib/utils"

import type { Appointment } from "@/app/appointments/services/appointmentService"

import { formatDayHeader, getWeekDays, isSameDay } from "../utils/week-range"

import { buildTimeSlots } from "../utils/time-slots"

import { groupAppointmentsByDay } from "../utils/appointment-position"

import { CALENDAR_HOUR_ROW_CLASS } from "../constants/calendar"

import { DayTimeColumn } from "./DayTimeColumn"

import { WeeklyCalendarSkeleton } from "./WeeklyCalendarSkeleton"

interface WeeklyCalendarGridProps {
  anchorDate: Date

  /** Chỉ hiện các ngày này (VD chế độ Hôm nay); mặc định cả tuần của anchorDate */
  days?: Date[]

  /** Thẻ lịch hẹn hiện thêm bác sĩ, trạng thái (dùng khi cột đủ rộng) */
  detailed?: boolean

  appointments: Appointment[]

  loading: boolean

  showDoctor?: boolean

  onSlotClick: (day: Date, hour: number, minute: number) => void

  onAppointmentClick: (appointment: Appointment) => void

  className?: string
}

const TIME_SLOTS = buildTimeSlots()

const CALENDAR_MIN_HEIGHT = "min-h-[calc(100dvh-10.5rem)]"

export function WeeklyCalendarGrid({
  anchorDate,

  days,

  detailed = false,

  appointments,

  loading,

  showDoctor = false,

  onSlotClick,

  onAppointmentClick,

  className,
}: WeeklyCalendarGridProps) {
  const weekDays = days ?? getWeekDays(anchorDate)
  const gridStyle = {
    gridTemplateColumns: `72px repeat(${weekDays.length}, minmax(120px, 1fr))`,
    gridTemplateRows: "auto minmax(0, 1fr)",
  }

  const dayMap = groupAppointmentsByDay(appointments)

  const now = new Date()

  return (
    <Card
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden py-0",
        className
      )}
    >
      <CardContent className="min-h-0 flex-1 overflow-hidden p-0">
        <div className="h-full overflow-x-auto overflow-y-auto">
          {loading ? (
            <WeeklyCalendarSkeleton />
          ) : (
            <div
              className={cn(
                "grid h-full",
                weekDays.length > 1 && "min-w-[900px]",
                CALENDAR_MIN_HEIGHT
              )}
              style={gridStyle}
            >
              <div className="sticky left-0 z-20 border-r border-b border-border bg-muted" />

              {weekDays.map((day) => {
                const today = isSameDay(day, now)
                const pastDay = isBefore(day, startOfDay(now))

                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "sticky top-0 z-10 border-r border-b border-border bg-muted p-2 text-center text-xs font-semibold",
                      today &&
                        "border-b-2 border-b-primary bg-primary/10 text-primary",
                      !today && pastDay && "text-muted-foreground"
                    )}
                  >
                    <div>{formatDayHeader(day)}</div>

                    {today ? (
                      <Badge className="mt-1 border-primary/20 bg-primary text-primary-foreground">
                        Hôm nay
                      </Badge>
                    ) : null}
                  </div>
                )
              })}

              <div className="sticky left-0 z-10 row-start-2 flex h-full min-h-0 flex-col border-r border-border bg-muted">
                {TIME_SLOTS.map((slot) => (
                  <div
                    key={slot.label}
                    className={cn(
                      "flex items-start border-b border-border px-2 pt-1.5 text-[11px] font-medium text-foreground",
                      CALENDAR_HOUR_ROW_CLASS
                    )}
                  >
                    {slot.label}
                  </div>
                ))}
              </div>

              {weekDays.map((day) => (
                <DayTimeColumn
                  key={day.toISOString()}
                  className="row-start-2"
                  day={day}
                  slots={TIME_SLOTS}
                  appointments={dayMap.get(format(day, "yyyy-MM-dd")) ?? []}
                  isToday={isSameDay(day, now)}
                  now={now}
                  showDoctor={showDoctor}
                  detailed={detailed}
                  onSlotClick={(hour, minute) => onSlotClick(day, hour, minute)}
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
