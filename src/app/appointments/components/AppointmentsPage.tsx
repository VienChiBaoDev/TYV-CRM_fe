import { useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useActiveClinic } from "@/hooks/use-active-clinic"
import {
  matchesClinic,
  useStaffPickerOptions,
} from "@/hooks/use-staff-picker-options"

import type { Appointment } from "@/app/appointments/services/appointmentService"

import { weekAppointmentsQueryOptions } from "../queries/appointment-query"

import { parseDisplayDatetimeToIsoDate, toIsoDate } from "@/lib/date-vi"

import { getWeekRange, toApiRangeIso } from "../utils/week-range"

import { WeekNavigator } from "./WeekNavigator"

import { WeeklyCalendarGrid } from "./WeeklyCalendarGrid"

import { DoctorColorLegend } from "./DoctorColorLegend"

import {
  AppointmentDialog,
  type AppointmentDialogContext,
} from "./AppointmentDialog"

const ALL_DOCTORS_VALUE = "all"

export function AppointmentsPage() {
  const { activeClinicId, activeClinic } = useActiveClinic()

  const [anchorDate, setAnchorDate] = useState(() => new Date())
  const [todayView, setTodayView] = useState(false)
  const [doctorId, setDoctorId] = useState("")

  const [dialogOpen, setDialogOpen] = useState(false)

  const [dialogContext, setDialogContext] =
    useState<AppointmentDialogContext | null>(null)

  const { staffOptions } = useStaffPickerOptions()

  const doctorSelectOptions = useMemo(
    () =>
      staffOptions
        .filter((staff) => staff.role === "DOCTOR")
        .filter((staff) => matchesClinic(staff, activeClinicId ?? undefined))
        .map((staff) => ({
          value: staff.id,
          label: staff.fullName,
          color: staff.color,
        })),
    [staffOptions, activeClinicId]
  )

  // Mọi bác sĩ (kể cả khác cơ sở) để ca hẹn cũ vẫn đúng màu.
  const doctorColorById = useMemo(
    () =>
      new Map(
        staffOptions.flatMap((staff) =>
          staff.role === "DOCTOR" && staff.color
            ? [[staff.id, staff.color] as const]
            : []
        )
      ),
    [staffOptions]
  )

  const showAllDoctors = !doctorId

  const { start, end } = getWeekRange(anchorDate)

  const { from, to } = toApiRangeIso(start, end)

  const { data: appointments = [], isLoading } = useQuery(
    weekAppointmentsQueryOptions({
      clinicId: activeClinicId ?? undefined,
      from,
      to,
      doctorId: doctorId || undefined,
    })
  )

  // Chế độ Hôm nay: dữ liệu tuần đã gồm hôm nay, chỉ lọc lại
  const todayKey = toIsoDate(new Date())
  const visibleAppointments = todayView
    ? appointments.filter(
        (item) => parseDisplayDatetimeToIsoDate(item.scheduledAt) === todayKey
      )
    : appointments

  const legendDoctors = useMemo(() => {
    const counts = new Map(
      doctorSelectOptions.map((option) => [option.label, 0])
    )

    for (const appointment of visibleAppointments) {
      if (!appointment.doctorName) continue
      counts.set(
        appointment.doctorName,
        (counts.get(appointment.doctorName) ?? 0) + 1
      )
    }

    return doctorSelectOptions.map((option) => ({
      name: option.label,
      color: option.color,
      count: counts.get(option.label) ?? 0,
    }))
  }, [doctorSelectOptions, visibleAppointments])

  const openCreateDialog = (
    day?: Date,
    hour?: number,
    minute?: number,
    slotDoctorId?: string
  ) => {
    if (day != null && hour != null && minute != null) {
      const slotDate = new Date(day)
      slotDate.setHours(hour, minute, 0, 0)
      if (slotDate < new Date()) return
    }

    setDialogContext({
      mode: "create",

      day: day ?? new Date(),

      hour: hour ?? 9,

      minute: minute ?? 0,

      defaultDoctorId: slotDoctorId || doctorId || undefined,
    })

    setDialogOpen(true)
  }

  const openEditDialog = (appointment: Appointment) => {
    setDialogContext({ mode: "edit", appointment })

    setDialogOpen(true)
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden bg-background p-3 md:p-4">
      <div className="flex shrink-0 flex-wrap items-start justify-between gap-3">
        <WeekNavigator
          anchorDate={anchorDate}
          onAnchorChange={setAnchorDate}
          todayView={todayView}
          onTodayViewChange={setTodayView}
          activeClinicName={activeClinic?.name ?? "Chưa chọn cơ sở"}
          appointmentCount={visibleAppointments.length}
        />

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] space-y-1.5">
            <Label htmlFor="appointment-doctor-filter">Bác sĩ</Label>
            <Select
              value={doctorId || ALL_DOCTORS_VALUE}
              onValueChange={(value) =>
                setDoctorId(value === ALL_DOCTORS_VALUE ? "" : value)
              }
            >
              <SelectTrigger id="appointment-doctor-filter" className="w-full">
                <SelectValue placeholder="Tất cả bác sĩ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_DOCTORS_VALUE}>Tất cả bác sĩ</SelectItem>
                {doctorSelectOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="button" onClick={() => openCreateDialog()}>
            <Plus className="mr-1.5 h-4 w-4" />
            Đặt lịch mới
          </Button>
        </div>
      </div>

      {/* Hôm nay: mỗi bác sĩ một cột, tiêu đề cột đã có màu và số ca */}
      {showAllDoctors && !todayView ? (
        <DoctorColorLegend doctors={legendDoctors} />
      ) : null}

      <WeeklyCalendarGrid
        anchorDate={anchorDate}
        doctorColumns={
          todayView
            ? doctorSelectOptions
                .filter((option) => !doctorId || option.value === doctorId)
                .map((option) => ({
                  id: option.value,
                  name: option.label,
                  color: option.color,
                }))
            : undefined
        }
        appointments={visibleAppointments}
        doctorColorById={doctorColorById}
        loading={isLoading}
        showDoctor={showAllDoctors}
        onSlotClick={openCreateDialog}
        onAppointmentClick={openEditDialog}
      />

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        clinicId={activeClinicId}
        context={dialogContext}
      />
    </div>
  )
}
