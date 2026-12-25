import { Skeleton } from "@/components/ui/skeleton"

import { cn } from "@/lib/utils"

import {
  CALENDAR_APPOINTMENT_HOUR_ROW_CLASS,
  getCalendarRowCount,
} from "@/app/appointments/constants/calendar"

const SKELETON_ROWS = getCalendarRowCount()
const SKELETON_DAYS = 7

const GRID_STYLE = {
  gridTemplateColumns: "72px repeat(7, minmax(120px, 1fr))",
  gridTemplateRows: "auto auto",
} as const

export function StaffScheduleSkeleton() {
  return (
    <div className="grid min-w-[900px] bg-white" style={GRID_STYLE}>
      <Skeleton className="h-11 rounded-none" />
      {Array.from({ length: SKELETON_DAYS }).map((_, index) => (
        <Skeleton key={`header-${index}`} className="h-11 rounded-none" />
      ))}

      <div className="row-start-2 flex flex-col border-r border-border">
        {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
          <Skeleton
            key={`time-${index}`}
            className={cn("rounded-none", CALENDAR_APPOINTMENT_HOUR_ROW_CLASS)}
          />
        ))}
      </div>

      {Array.from({ length: SKELETON_DAYS }).map((_, dayIndex) => (
        <div key={`day-${dayIndex}`} className="row-start-2 flex flex-col">
          {Array.from({ length: SKELETON_ROWS }).map((__, rowIndex) => (
            <Skeleton
              key={`cell-${dayIndex}-${rowIndex}`}
              className={cn(
                "rounded-none border-b border-border",
                CALENDAR_APPOINTMENT_HOUR_ROW_CLASS
              )}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
