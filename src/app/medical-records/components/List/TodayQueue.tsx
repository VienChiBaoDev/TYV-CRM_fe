import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { KanbanSquare, List, LogIn } from "lucide-react"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { getFlowStep } from "@/app/appointments/constants/flow"
import {
  APPOINTMENT_STATUS_LABELS,
  canCheckInAppointment,
} from "@/app/appointments/constants/calendar"
import {
  appointmentKeys,
  todayAppointmentsQueryOptions,
} from "@/app/appointments/queries/appointment-query"
import {
  checkInAppointment,
  type Appointment,
  type AppointmentStatus,
} from "@/app/appointments/services/appointmentService"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { patientKeys } from "@/app/medical-records/queries/patient-query"
import { roomKeys } from "@/app/rooms/queries/room-query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { urlPaths } from "@/constants/urlPaths"
import { cn } from "@/lib/utils"

import { FlowBoard } from "./FlowBoard"

const REFRESH_INTERVAL_MS = 30_000

type QueueFilter = "all" | "waiting" | "in" | "done"

const FILTERS: { value: QueueFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "waiting", label: "Chờ đến" },
  { value: "in", label: "Đã đến" },
  { value: "done", label: "Xong" },
]

const FILTER_STATUSES: Record<
  Exclude<QueueFilter, "all">,
  AppointmentStatus[]
> = {
  waiting: ["BOOKED", "CONFIRMED"],
  in: ["CHECKED_IN"],
  done: ["DONE"],
}

const STATUS_BADGE_CLASS: Partial<Record<AppointmentStatus, string>> = {
  BOOKED: "border-slate-200 bg-slate-50 text-slate-700",
  CONFIRMED: "border-sky-200 bg-sky-50 text-sky-700",
  CHECKED_IN: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DONE: "border-slate-200 bg-slate-100 text-slate-500",
}

/** Lịch hủy / không đến không nằm trong hàng chờ trong ngày. */
const QUEUE_STATUSES = new Set<AppointmentStatus>([
  "BOOKED",
  "CONFIRMED",
  "CHECKED_IN",
  "DONE",
])

/** Khách đã đến thì hiện bước trong quy trình thay cho trạng thái lịch hẹn. */
function statusBadge(appointment: Appointment) {
  if (appointment.status === "CHECKED_IN" && appointment.stage) {
    const step = getFlowStep(appointment.stage)
    return { label: step.label, className: step.badge }
  }
  return {
    label: APPOINTMENT_STATUS_LABELS[appointment.status],
    className: STATUS_BADGE_CLASS[appointment.status],
  }
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message
    if (typeof message === "string") return message
    if (Array.isArray(message) && typeof message[0] === "string") {
      return message[0]
    }
  }
  return "Không thể check-in. Vui lòng thử lại."
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
}

interface TodayQueueProps {
  clinicId: string | null
  /** Từ khóa ô tìm kiếm chung — lọc theo tên, SĐT, mã khách. */
  searchText: string
}

export function TodayQueue({ clinicId, searchText }: TodayQueueProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<QueueFilter>("all")
  const [layout, setLayout] = useState<"list" | "flow">("flow")

  const {
    data: appointments = [],
    isLoading,
    isError,
  } = useQuery(
    todayAppointmentsQueryOptions(clinicId ?? undefined, {
      refetchIntervalMs: REFRESH_INTERVAL_MS,
    })
  )

  const queue = useMemo(
    () =>
      appointments
        .filter((appointment) => QUEUE_STATUSES.has(appointment.status))
        .sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        ),
    [appointments]
  )

  const counts = useMemo(
    () => ({
      all: queue.length,
      waiting: queue.filter((a) => FILTER_STATUSES.waiting.includes(a.status))
        .length,
      in: queue.filter((a) => FILTER_STATUSES.in.includes(a.status)).length,
      done: queue.filter((a) => FILTER_STATUSES.done.includes(a.status)).length,
    }),
    [queue]
  )

  const visible = useMemo(() => {
    const keyword = normalize(searchText.trim())
    return queue.filter((appointment) => {
      if (
        filter !== "all" &&
        !FILTER_STATUSES[filter].includes(appointment.status)
      ) {
        return false
      }
      if (!keyword) return true
      const haystack = normalize(
        [
          appointment.patient?.fullName,
          appointment.patient?.patientCode,
          appointment.patient?.phone,
        ]
          .filter(Boolean)
          .join(" ")
      )
      return haystack.includes(keyword)
    })
  }, [queue, filter, searchText])

  const openProfile = (patientId: string) =>
    navigate(urlPaths.medicalRecords(patientId))

  const checkInMutation = useMutation({
    mutationFn: (appointment: Appointment) =>
      checkInAppointment(appointment.id, {}),
    onSuccess: (_data, appointment) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      queryClient.invalidateQueries({ queryKey: patientKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(appointment.patientId),
      })
      toast.success(
        `Đã check-in ${appointment.patient?.fullName ?? "khách hàng"}`,
        {
          action: {
            label: "Mở hồ sơ",
            onClick: () => openProfile(appointment.patientId),
          },
        }
      )
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      toast.error(getErrorMessage(error))
    },
  })

  const checkingInId = checkInMutation.isPending
    ? checkInMutation.variables?.id
    : undefined

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              filter === item.value
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            {item.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-[10px] font-semibold tabular-nums",
                filter === item.value
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              )}
            >
              {counts[item.value]}
            </span>
          </button>
        ))}
        <span className="ml-auto text-[11px] text-slate-400">
          Tự cập nhật mỗi 30 giây
        </span>
        <div
          role="group"
          aria-label="Kiểu hiển thị"
          className="inline-flex rounded-lg bg-slate-100 p-0.5"
        >
          {(
            [
              { value: "flow", label: "Quy trình", icon: KanbanSquare },
              { value: "list", label: "Danh sách", icon: List },
            ] as const
          ).map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={layout === value}
              onClick={() => setLayout(value)}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                layout === value
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {layout === "flow" && !isLoading && !isError && clinicId ? (
        visible.length === 0 ? (
          <p className="rounded-lg border border-slate-100 p-10 text-center text-sm text-slate-500">
            {queue.length === 0
              ? "Hôm nay chưa có lịch hẹn nào"
              : "Không có khách phù hợp"}
          </p>
        ) : (
          <FlowBoard
            appointments={visible}
            onOpenProfile={openProfile}
            onCheckIn={(appointment) => checkInMutation.mutate(appointment)}
            checkInBusyId={
              checkingInId ?? (checkInMutation.isPending ? "" : undefined)
            }
          />
        )
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-100">
          {isLoading || !clinicId ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
              ))}
            </div>
          ) : isError ? (
            <p className="p-8 text-center text-sm text-red-600">
              Không tải được lịch hôm nay. Vui lòng thử lại.
            </p>
          ) : visible.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                {queue.length === 0
                  ? "Hôm nay chưa có lịch hẹn nào"
                  : "Không có khách phù hợp"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {queue.length === 0
                  ? "Khách vãng lai: dùng nút Check-in ở tab Tất cả khách hoặc Khách mới."
                  : "Thử đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visible.map((appointment) => {
                const canCheckIn = canCheckInAppointment(
                  appointment.status,
                  appointment.visitId
                )
                const badge = statusBadge(appointment)
                return (
                  <li
                    key={appointment.id}
                    className="flex items-center gap-4 px-4 py-3"
                  >
                    <span className="w-14 shrink-0 text-sm font-semibold text-slate-800 tabular-nums">
                      {formatTime(appointment.scheduledAt)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {appointment.patient?.fullName ?? "Khách hàng"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {appointment.patient?.patientCode}
                        {appointment.serviceName
                          ? ` · ${appointment.serviceName}`
                          : ""}
                      </p>
                    </div>
                    <span className="hidden w-40 shrink-0 truncate text-xs text-slate-600 md:block">
                      {appointment.doctorName ?? "Chưa phân công"}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn("shrink-0", badge.className)}
                    >
                      {badge.label}
                    </Badge>
                    <div className="flex w-28 shrink-0 justify-end">
                      {canCheckIn ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          disabled={checkInMutation.isPending}
                          onClick={() => checkInMutation.mutate(appointment)}
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          {checkingInId === appointment.id
                            ? "Đang..."
                            : "Check-in"}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-xs"
                          onClick={() => openProfile(appointment.patientId)}
                        >
                          Mở hồ sơ
                        </Button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
