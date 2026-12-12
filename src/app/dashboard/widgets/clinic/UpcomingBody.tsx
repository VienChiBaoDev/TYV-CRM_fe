import { format } from "date-fns"
import { Link } from "react-router-dom"

import { APPOINTMENT_STATUS_LABELS } from "@/app/appointments/constants/calendar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { urlPaths } from "@/constants/urlPaths"
import { SectionCard } from "../../components/ui/SectionCard"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { APPOINTMENT_STATUS_TONE } from "../../constants/status-colors"
import { TABLE_CELL_CLASS, TABLE_HEAD_CLASS } from "../format"
import type { WidgetInput } from "../types"
import { QueryGate } from "./QueryGate"

export function UpcomingBody({ input }: { input: WidgetInput }) {
  const { todayStats, today } = input.clinic

  return (
    <SectionCard
      title="Khách sắp đến"
      className="h-full"
      action={
        <Link
          to={urlPaths.appointments}
          className="inline-flex h-9 items-center text-sm text-primary hover:underline"
        >
          Xem lịch hẹn →
        </Link>
      }
    >
      <QueryGate state={today} height={200}>
        {todayStats.upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">Không còn lịch chờ.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className={TABLE_HEAD_CLASS}>Giờ</TableHead>
                <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
                <TableHead className={TABLE_HEAD_CLASS}>Bác sĩ</TableHead>
                <TableHead className={TABLE_HEAD_CLASS}>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {todayStats.upcoming.map((a) => (
                <TableRow key={a.id}>
                  <TableCell
                    className={`${TABLE_CELL_CLASS} font-medium tabular-nums`}
                  >
                    {format(new Date(a.scheduledAt), "HH:mm")}
                  </TableCell>
                  <TableCell className={TABLE_CELL_CLASS}>
                    <p className="font-medium">{a.patient?.fullName ?? "—"}</p>
                    {a.patient?.patientCode ? (
                      <p className="text-xs text-muted-foreground">
                        {a.patient.patientCode}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className={TABLE_CELL_CLASS}>
                    {a.doctorName ?? "—"}
                  </TableCell>
                  <TableCell className={TABLE_CELL_CLASS}>
                    <StatusBadge
                      label={APPOINTMENT_STATUS_LABELS[a.status]}
                      tone={APPOINTMENT_STATUS_TONE[a.status]}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </QueryGate>
    </SectionCard>
  )
}
