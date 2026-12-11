import { useQueries, useQuery } from "@tanstack/react-query"
import {
  eachDayOfInterval,
  endOfDay,
  format,
  startOfDay,
  subDays,
} from "date-fns"
import { CalendarCheck, DoorOpen, Pill, UserX, Users } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import {
  todayAppointmentsQueryOptions,
  weekAppointmentsQueryOptions,
} from "@/app/appointments/queries/appointment-query"
import { patientListQueryOptions } from "@/app/medical-records/queries/patient-query"
import type { PharmacyOrderStatus } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { PHARMACY_ORDER_STATUS_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-order-status"
import { pharmacyOrderListQueryOptions } from "@/app/pharmacy-orders/queries/pharmacy-order-query"
import { roomBoardQueryOptions } from "@/app/rooms/queries/room-query"
import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"
import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useCan } from "@/lib/permissions"
import { myDashboardQueryOptions } from "../queries/dashboard-query"
import type { DashboardPeriod } from "../types/dashboard"
import { MyDashboardSection } from "./MyDashboardSection"
import { StatCard } from "./StatCard"

const PENDING_PHARMACY: PharmacyOrderStatus[] = [
  "REPORTED",
  "PACKING",
  "PACKED",
]

export function DashboardPage() {
  const { activeClinicId, activeClinic } = useActiveClinic()
  const clinicId = activeClinicId ?? undefined
  const canPatients = useCan(PERMISSIONS.PATIENTS_READ)

  const [period, setPeriod] = useState<DashboardPeriod>("today")
  const me = useQuery(
    myDashboardQueryOptions({ clinicId: activeClinicId ?? "", period })
  )
  // Ô nào role có (và người dùng đủ quyền) thì BE mới đưa vào `widgets`.
  const has = (key: DashboardWidgetKey) =>
    me.data?.widgets.includes(key) ?? false

  const today = useQuery({
    ...todayAppointmentsQueryOptions(clinicId, { refetchIntervalMs: 60_000 }),
    enabled:
      Boolean(clinicId) &&
      (has("clinic-today-summary") ||
        has("clinic-today-flow") ||
        has("clinic-upcoming")),
  })

  const weekRange = useMemo(() => {
    const now = new Date()
    return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) }
  }, [])
  const week = useQuery({
    ...weekAppointmentsQueryOptions({
      clinicId,
      from: weekRange.from.toISOString(),
      to: weekRange.to.toISOString(),
    }),
    enabled: Boolean(clinicId) && has("clinic-week-chart"),
  })

  const patients = useQuery({
    ...patientListQueryOptions({ clinicId, page: 1, limit: 1 }),
    // Tổng khách hàng chỉ hiện trong thẻ Phiếu thuốc chờ gửi.
    enabled: Boolean(clinicId) && canPatients && has("clinic-pharmacy"),
  })

  const rooms = useQuery({
    ...roomBoardQueryOptions(activeClinicId),
    enabled: Boolean(activeClinicId) && has("clinic-today-summary"),
  })

  // Chỉ cần meta.total của từng trạng thái nên lấy limit 1.
  const pharmacy = useQueries({
    queries: PENDING_PHARMACY.map((status) => ({
      ...pharmacyOrderListQueryOptions({
        clinicId: activeClinicId ?? "",
        page: 1,
        limit: 1,
        status,
      }),
      enabled: Boolean(activeClinicId) && has("clinic-pharmacy"),
    })),
  })

  const todayStats = useMemo(() => {
    const list = today.data ?? []
    const byStage = Object.fromEntries(FLOW_STEPS.map((s) => [s.stage, 0]))
    let cancelled = 0
    let noShow = 0
    for (const a of list) {
      if (a.status === "CANCELLED") cancelled++
      else if (a.status === "NO_SHOW") noShow++
      if (a.stage) byStage[a.stage]++
    }
    const active = list.length - cancelled - noShow
    const inClinic =
      byStage.arrived +
      byStage.screening +
      byStage.ready +
      byStage.exam +
      byStage.treatment
    const upcoming = list
      .filter((a) => a.stage === "booked")
      .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
      .slice(0, 6)
    return {
      total: list.length,
      active,
      cancelled,
      noShow,
      inClinic,
      byStage,
      upcoming,
    }
  }, [today.data])

  const weekly = useMemo(() => {
    const days = eachDayOfInterval({ start: weekRange.from, end: weekRange.to })
    const counts = new Map(days.map((d) => [format(d, "yyyy-MM-dd"), 0]))
    for (const a of week.data ?? []) {
      if (a.status === "CANCELLED") continue
      const key = format(new Date(a.scheduledAt), "yyyy-MM-dd")
      if (counts.has(key)) counts.set(key, counts.get(key)! + 1)
    }
    const max = Math.max(1, ...counts.values())
    return days.map((d) => {
      const count = counts.get(format(d, "yyyy-MM-dd")) ?? 0
      return { label: format(d, "dd/MM"), count, pct: (count / max) * 100 }
    })
  }, [week.data, weekRange])

  const roomStats = useMemo(() => {
    const list = rooms.data ?? []
    const capacity = list.reduce((s, r) => s + r.capacity, 0)
    const occupied = list.reduce((s, r) => s + r.occupiedCount, 0)
    return {
      capacity,
      occupied,
      full: list.filter((r) => r.status === "FULL").length,
      empty: list.filter((r) => r.status === "EMPTY").length,
      total: list.length,
    }
  }, [rooms.data])

  const pharmacyPending = pharmacy.reduce(
    (s, q) => s + (q.data?.meta.total ?? 0),
    0
  )
  // Thẻ chỉ được vẽ khi role có ô, nên không cần kiểm quyền ở từng số.
  const showCount = (value: number | undefined) =>
    value !== undefined ? value.toLocaleString("vi-VN") : "—"
  const show = (allowed: boolean, value: number | undefined) =>
    allowed ? showCount(value) : "—"

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto px-4 py-4 md:px-6">
      <PageHeader
        title="Dashboard"
        description={`Tổng quan hoạt động hôm nay${activeClinic ? ` — ${activeClinic.name}` : ""}`}
      />

      {me.isError && !me.data ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Không tải được dashboard. Vui lòng thử lại.
        </p>
      ) : null}

      {me.data?.widgets.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Vai trò của bạn chưa có ô dashboard.
        </p>
      ) : null}

      {me.data ? (
        <MyDashboardSection
          me={me.data}
          period={period}
          onPeriodChange={setPeriod}
          refreshing={me.isPlaceholderData}
        />
      ) : null}

      {(has("clinic-today-summary") || has("clinic-pharmacy")) && (
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {has("clinic-today-summary") && (
            <>
              <StatCard
                icon={<CalendarCheck className="h-4 w-4" />}
                label="Lịch hẹn hôm nay"
                value={showCount(today.data ? todayStats.active : undefined)}
                sub={`${todayStats.byStage.done ?? 0} đã xong`}
              />
              <StatCard
                icon={<Users className="h-4 w-4" />}
                label="Khách đang ở phòng khám"
                value={showCount(today.data ? todayStats.inClinic : undefined)}
                sub={`${todayStats.byStage.booked ?? 0} chưa đến`}
              />
              <StatCard
                icon={<UserX className="h-4 w-4" />}
                label="Hủy / không đến"
                value={showCount(
                  today.data
                    ? todayStats.cancelled + todayStats.noShow
                    : undefined
                )}
                sub={`${todayStats.cancelled} hủy · ${todayStats.noShow} không đến`}
              />
              <StatCard
                icon={<DoorOpen className="h-4 w-4" />}
                label="Công suất phòng"
                value={
                  rooms.data
                    ? `${roomStats.occupied}/${roomStats.capacity}`
                    : "—"
                }
                sub={`${roomStats.full} phòng đầy · ${roomStats.empty} trống`}
              />
            </>
          )}
          {has("clinic-pharmacy") && (
            <StatCard
              icon={<Pill className="h-4 w-4" />}
              label="Phiếu thuốc chờ gửi"
              value={showCount(
                pharmacy.every((q) => q.data) ? pharmacyPending : undefined
              )}
              sub={`Tổng khách hàng: ${show(canPatients, patients.data?.meta.total)}`}
            />
          )}
        </div>
      )}

      {(has("clinic-week-chart") || has("clinic-today-flow")) && (
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {has("clinic-week-chart") && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Lịch hẹn 7 ngày gần nhất</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-44 items-end gap-2">
                  {weekly.map((d) => (
                    <div
                      key={d.label}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    >
                      <span className="text-xs font-medium tabular-nums">
                        {d.count}
                      </span>
                      <div
                        className="w-full max-w-10 rounded-t bg-primary/80"
                        style={{ height: `${d.pct}%` }}
                        aria-label={`${d.label}: ${d.count} lịch hẹn`}
                      />
                      <span className="text-xs text-muted-foreground">
                        {d.label}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {has("clinic-today-flow") && (
            <Card>
              <CardHeader>
                <CardTitle>Quy trình hôm nay</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {FLOW_STEPS.map((step) => {
                  const count = todayStats.byStage[step.stage] ?? 0
                  const pct = todayStats.active
                    ? (count / todayStats.active) * 100
                    : 0
                  return (
                    <div key={step.stage} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{step.label}</span>
                        <span className="font-medium tabular-nums">
                          {count}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${step.accent}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {(has("clinic-upcoming") || has("clinic-pharmacy")) && (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {has("clinic-upcoming") && (
            <Card>
              <CardHeader>
                <CardTitle>Khách sắp đến</CardTitle>
              </CardHeader>
              <CardContent>
                {todayStats.upcoming.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Không còn lịch chờ.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {todayStats.upcoming.map((a) => (
                      <li
                        key={a.id}
                        className="flex items-center justify-between py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {a.patient?.fullName ?? "—"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {[a.serviceName, a.doctorName]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </p>
                        </div>
                        <span className="text-sm tabular-nums">
                          {format(new Date(a.scheduledAt), "HH:mm")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  to={urlPaths.appointments}
                  className="mt-2 inline-block text-xs text-primary hover:underline"
                >
                  Xem lịch hẹn →
                </Link>
              </CardContent>
            </Card>
          )}

          {has("clinic-pharmacy") && (
            <Card>
              <CardHeader>
                <CardTitle>Phiếu đóng gói thuốc</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {PENDING_PHARMACY.map((status, i) => (
                    <li key={status} className="flex justify-between py-2">
                      <span>{PHARMACY_ORDER_STATUS_LABEL[status]}</span>
                      <span className="font-medium tabular-nums">
                        {showCount(pharmacy[i].data?.meta.total)}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={urlPaths.pharmacyOrders}
                  className="mt-2 inline-block text-xs text-primary hover:underline"
                >
                  Xem phiếu đóng gói →
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
