import { CalendarCheck, Users } from "lucide-react"
import { Link } from "react-router-dom"

import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import { APPOINTMENT_STATUSES } from "@/app/appointments/services/appointmentService"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DASHBOARD_WIDGETS } from "@/constants/dashboard-widgets"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"
import type { DoctorAppointmentsData } from "../../types/dashboard"
import { StatCard } from "../StatCard"

export function DoctorAppointmentsCard({
  data,
  periodLabel,
  className,
}: {
  data: DoctorAppointmentsData
  periodLabel: string
  className?: string
}) {
  const { label } = DASHBOARD_WIDGETS["doctor-appointments"]
  const cancelled = data.byStatus.CANCELLED ?? 0
  const all = APPOINTMENT_STATUSES.reduce(
    (sum, status) => sum + (data.byStatus[status] ?? 0),
    0
  )
  const statuses = APPOINTMENT_STATUSES.filter(
    (status) => (data.byStatus[status] ?? 0) > 0
  )
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<CalendarCheck className="h-4 w-4" />}
            label="Lịch khám"
            value={(all - cancelled).toLocaleString("vi-VN")}
            sub={`${periodLabel} · ${cancelled} đã hủy`}
          />
          <StatCard
            icon={<Users className="h-4 w-4" />}
            label="Bệnh nhân được hẹn"
            value={data.patientCount.toLocaleString("vi-VN")}
            sub={periodLabel}
          />
        </div>
        {all === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có lịch khám trong kỳ này.
          </p>
        ) : (
          <>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Theo trạng thái
              </p>
              {statuses.map((status) => (
                <div key={status} className="flex justify-between text-xs">
                  <span>{APPOINTMENT_STATUS_LABELS[status]}</span>
                  <span className="font-medium tabular-nums">
                    {data.byStatus[status]}
                  </span>
                </div>
              ))}
            </div>
            {data.topPatients.length > 0 ? (
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Bệnh nhân hẹn nhiều nhất
                </p>
                <ul className="divide-y">
                  {data.topPatients.map((patient) => (
                    <li
                      key={patient.id}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <div className="min-w-0">
                        <Link
                          to={urlPaths.medicalRecords(patient.id)}
                          className="block truncate font-medium hover:underline"
                        >
                          {patient.fullName}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {patient.patientCode}
                        </p>
                      </div>
                      <span className="text-sm tabular-nums">
                        {patient.count} lần
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
        <Link
          to={urlPaths.appointments}
          className="inline-block text-xs text-primary hover:underline"
        >
          Xem tất cả →
        </Link>
      </CardContent>
    </Card>
  )
}
