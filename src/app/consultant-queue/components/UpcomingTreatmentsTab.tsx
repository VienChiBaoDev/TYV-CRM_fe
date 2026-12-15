import { useQuery, useQueryClient } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { addDays, differenceInCalendarDays } from "date-fns"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import {
  AppointmentDialog,
  type AppointmentDialogContext,
} from "@/app/appointments/components/AppointmentDialog"
import { DataTable } from "@/components/data-table/data-table"
import { DatePickerFieldIso } from "@/components/FieldCustom/DatePickerField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { urlPaths } from "@/constants/urlPaths"
import {
  formatDatetimeVi,
  formatIsoDateToVi,
  parseIsoDate,
  toIsoDate,
} from "@/lib/date-vi"
import {
  upcomingTreatmentKeys,
  upcomingTreatmentsQueryOptions,
} from "../queries/consultant-queue-query"
import type { UpcomingTreatment } from "../services/consultant-queue-api"

/** Mặc định: quá hạn trong 30 ngày + 7 ngày tới (BE giới hạn 92 ngày) */
const DEFAULT_OVERDUE_DAYS = 30
const DEFAULT_AHEAD_DAYS = 7

function DueBadge({ isoDate }: { isoDate: string }) {
  const date = parseIsoDate(isoDate)
  const diff = date ? differenceInCalendarDays(date, new Date()) : 0
  return (
    <div>
      <div className="font-medium text-slate-700">
        {formatIsoDateToVi(isoDate)}
      </div>
      {diff < 0 && (
        <Badge variant="destructive" className="mt-0.5 text-[10px]">
          Quá hạn {-diff} ngày
        </Badge>
      )}
      {diff === 0 && (
        <Badge className="mt-0.5 bg-amber-500 text-[10px]">Hôm nay</Badge>
      )}
    </div>
  )
}

export function UpcomingTreatmentsTab({
  clinicId,
}: {
  clinicId: string | null
}) {
  const queryClient = useQueryClient()
  const [from, setFrom] = useState(() =>
    toIsoDate(addDays(new Date(), -DEFAULT_OVERDUE_DAYS))
  )
  const [to, setTo] = useState(() =>
    toIsoDate(addDays(new Date(), DEFAULT_AHEAD_DAYS))
  )
  const [booking, setBooking] = useState<AppointmentDialogContext | null>(null)

  const { data = [], isLoading } = useQuery(
    upcomingTreatmentsQueryOptions({ clinicId: clinicId ?? "", from, to })
  )

  const columns = useMemo<ColumnDef<UpcomingTreatment>[]>(
    () => [
      {
        id: "index",
        header: "#",
        cell: ({ row }) => (
          <span className="text-slate-500">{row.index + 1}</span>
        ),
      },
      {
        id: "date",
        header: "Ngày ĐT tiếp",
        cell: ({ row }) => (
          <DueBadge isoDate={row.original.nextTreatmentDate} />
        ),
      },
      {
        id: "patient",
        header: "Khách hàng",
        cell: ({ row }) => (
          <Link
            to={urlPaths.medicalRecords(row.original.patientId)}
            className="block hover:underline"
          >
            <div className="font-medium text-slate-700">
              {row.original.patientName}
            </div>
            <div className="text-xs text-slate-400">
              {row.original.patientCode} · {row.original.patientPhone}
            </div>
          </Link>
        ),
      },
      {
        id: "service",
        header: "Dịch vụ",
        cell: ({ row }) => (
          <div className="text-sm">
            <div className="font-medium text-slate-700">
              {row.original.serviceName}
            </div>
            <div className="text-xs text-slate-400">
              Đã làm {row.original.completedSessions}/
              {row.original.sessionTotal} buổi
            </div>
          </div>
        ),
      },
      {
        id: "nextContent",
        header: "Nội dung buổi sau",
        cell: ({ row }) => (
          <span className="line-clamp-2 text-sm text-slate-600">
            {row.original.nextContent || "—"}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Lịch hẹn",
        cell: ({ row }) => {
          const item = row.original
          if (item.nextAppointmentAt) {
            return (
              <span className="text-sm text-emerald-700">
                Đã đặt {formatDatetimeVi(item.nextAppointmentAt)}
              </span>
            )
          }
          const due = parseIsoDate(item.nextTreatmentDate) ?? new Date()
          return (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setBooking({
                  mode: "create",
                  // Quá hạn thì gợi ý hôm nay
                  day: due < new Date() ? new Date() : due,
                  hour: 9,
                  fixedPatient: {
                    id: item.patientId,
                    fullName: item.patientName,
                    patientCode: item.patientCode,
                    phone: item.patientPhone,
                  },
                })
              }
            >
              Đặt lịch
            </Button>
          )
        },
      },
    ],
    []
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-slate-500">
          Từ ngày
          <DatePickerFieldIso value={from} onChange={(v) => v && setFrom(v)} />
        </label>
        <label className="text-xs text-slate-500">
          Đến ngày
          <DatePickerFieldIso value={to} onChange={(v) => v && setTo(v)} />
        </label>
      </div>

      <div className="mt-1 min-h-0 flex-1 overflow-auto">
        <DataTable
          columns={columns}
          data={data}
          loading={isLoading || !clinicId}
          classNameTable="border-0 !p-0 shadow-none"
        />
      </div>

      <AppointmentDialog
        open={booking != null}
        onOpenChange={(open) => {
          if (open) return
          setBooking(null)
          void queryClient.invalidateQueries({
            queryKey: upcomingTreatmentKeys.all,
          })
        }}
        clinicId={clinicId}
        context={booking}
      />
    </div>
  )
}
