import { Link } from "react-router-dom"

import type { Appointment } from "@/app/appointments/services/appointmentService"

import { AppointmentStatusBadge } from "@/components/UiCustom/AppointmentStatusBadge"

import { Card } from "@/components/ui/card"

import { urlPaths } from "@/constants/urlPaths"

import { cn } from "@/lib/utils"

import { formatAppointmentTimeRangeVi } from "@/lib/date-vi"

import { APPOINTMENT_STATUS_STYLES } from "../constants/calendar"
import { getDoctorColor } from "../utils/doctor-colors"

interface AppointmentCardProps {
  appointment: Appointment
  variant?: "default" | "overlay"
  showDoctor?: boolean
  /** Màu đã chọn của bác sĩ; chưa có thì dùng màu dự phòng theo tên. */
  doctorColor?: string | null
  /** Thẻ rộng: hiện trạng thái ngay trên thẻ */
  detailed?: boolean
  onClick: () => void
}

export function AppointmentCard({
  appointment,
  variant = "default",
  showDoctor = false,
  doctorColor: chosenDoctorColor,
  detailed = false,
  onClick,
}: AppointmentCardProps) {
  const patientName =
    appointment.patient?.fullName ?? `BN #${appointment.patientId.slice(0, 8)}`

  const statusStyle =
    APPOINTMENT_STATUS_STYLES[appointment.status] ??
    APPOINTMENT_STATUS_STYLES.BOOKED

  const isOverlay = variant === "overlay"
  const doctorName = appointment.doctorName
  const doctorColor =
    showDoctor && doctorName
      ? getDoctorColor(doctorName, chosenDoctorColor)
      : null
  const showDoctorBorder = isOverlay && doctorColor != null

  const cardTitle = [
    patientName,
    doctorName,
    formatAppointmentTimeRangeVi(appointment.scheduledAt, appointment.endedAt),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Card
      size="sm"
      role="button"
      tabIndex={0}
      title={cardTitle}
      onClick={(event) => {
        event.stopPropagation()

        onClick()
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()

          event.stopPropagation()

          onClick()
        }
      }}
      className={cn(
        "cursor-pointer gap-0.5 shadow-none ring-0 transition-colors hover:brightness-95",
        isOverlay
          ? "flex h-full min-h-0 flex-col justify-center overflow-hidden py-0.5"
          : "gap-1 py-1.5",
        statusStyle,
        showDoctorBorder && "border-l-4"
      )}
      style={showDoctorBorder ? { borderLeftColor: doctorColor } : undefined}
    >
      <div className="flex items-start justify-between gap-1 px-1.5 sm:px-2">
        <p className="truncate text-[11px] leading-tight font-semibold">
          {patientName}
        </p>

        {!isOverlay || detailed ? (
          <AppointmentStatusBadge
            status={appointment.status}
            stage={appointment.stage}
            className="hidden shrink-0 sm:inline-flex"
          />
        ) : null}
      </div>

      <p className="truncate px-1.5 text-[10px] opacity-80 sm:px-2">
        {formatAppointmentTimeRangeVi(
          appointment.scheduledAt,
          appointment.endedAt
        )}
      </p>

      {!isOverlay && appointment.patient?.id ? (
        <Link
          to={urlPaths.medicalRecords(appointment.patient.id)}
          onClick={(event) => event.stopPropagation()}
          className="px-2 text-[10px] text-primary underline-offset-2 hover:underline"
        >
          Xem hồ sơ
        </Link>
      ) : null}
    </Card>
  )
}
