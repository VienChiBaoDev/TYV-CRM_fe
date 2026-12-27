import { getFlowStep } from "@/app/appointments/constants/flow"
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUS_STYLES,
} from "@/app/appointments/constants/calendar"
import type {
  AppointmentStage,
  AppointmentStatus,
} from "@/app/appointments/services/appointmentService"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus
  /** Bước trong ngày: khách đã tiếp nhận thì hiện bước này thay cho "Đã đến". */
  stage?: AppointmentStage | null
  className?: string
}

function usesFlowStage(
  status: AppointmentStatus,
  stage: AppointmentStage | null | undefined
): stage is AppointmentStage {
  return (
    (status === "CHECKED_IN" || status === "DONE") &&
    Boolean(stage)
  )
}

export function AppointmentStatusBadge({
  status,
  stage,
  className,
}: AppointmentStatusBadgeProps) {
  if (usesFlowStage(status, stage)) {
    const step = getFlowStep(stage)
    return (
      <Badge
        variant="outline"
        className={cn(
          "h-auto rounded-md px-1.5 py-0 text-[10px] font-medium",
          step.badge,
          className
        )}
      >
        {step.label}
      </Badge>
    )
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-auto rounded-md px-1.5 py-0 text-[10px] font-medium",
        APPOINTMENT_STATUS_STYLES[status],
        className
      )}
    >
      {APPOINTMENT_STATUS_LABELS[status]}
    </Badge>
  )
}
