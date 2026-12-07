import { queryOptions } from "@tanstack/react-query"

import {
  fetchAppointments,
  type Appointment,
} from "@/app/appointments/services/appointmentService"
import { todayRangeIso } from "@/app/appointments/utils/quick-check-in"

export const appointmentKeys = {
  all: ["appointments"] as const,
  week: (
    clinicId: string | undefined,
    from: string,
    to: string,
    doctorId?: string
  ) =>
    [
      ...appointmentKeys.all,
      "week",
      clinicId,
      from,
      to,
      doctorId ?? "all",
    ] as const,
}

export function todayAppointmentsQueryOptions(
  clinicId: string | undefined,
  options: { refetchIntervalMs?: number } = {}
) {
  const { from, to } = todayRangeIso()
  return queryOptions({
    queryKey: [...appointmentKeys.all, "today", clinicId, from.slice(0, 10)],
    queryFn: (): Promise<Appointment[]> =>
      fetchAppointments({ clinicId, from, to }),
    enabled: Boolean(clinicId),
    staleTime: 10_000,
    refetchInterval: options.refetchIntervalMs,
  })
}

export function weekAppointmentsQueryOptions(params: {
  clinicId?: string
  from: string
  to: string
  doctorId?: string
}) {
  return queryOptions({
    queryKey: appointmentKeys.week(
      params.clinicId,
      params.from,
      params.to,
      params.doctorId
    ),
    queryFn: (): Promise<Appointment[]> => fetchAppointments(params),
    staleTime: 30_000,
  })
}
