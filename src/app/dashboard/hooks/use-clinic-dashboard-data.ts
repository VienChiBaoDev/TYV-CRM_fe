import { useQuery } from "@tanstack/react-query"
import {
  eachDayOfInterval,
  endOfDay,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns"
import { useMemo } from "react"

import { FLOW_STEPS } from "@/app/appointments/constants/flow"
import { IN_CLINIC_STAGES } from "@/app/dashboard/constants/in-clinic-stages"
import {
  todayAppointmentsQueryOptions,
  weekAppointmentsQueryOptions,
} from "@/app/appointments/queries/appointment-query"
import type {
  Appointment,
  AppointmentStage,
} from "@/app/appointments/services/appointmentService"
import { patientListQueryOptions } from "@/app/medical-records/queries/patient-query"
import { roomBoardQueryOptions } from "@/app/rooms/queries/room-query"
import type { DashboardWidgetKey } from "@/constants/dashboard-widgets"
import { PERMISSIONS } from "@/constants/permissions"
import { toIsoDate } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { useNow } from "./use-now"

/** Trạng thái tải của một query cơ sở. Query bị tắt (ô không hiện) coi như chưa tải, không lỗi. */
export interface ClinicQueryState {
  isLoaded: boolean
  isError: boolean
}

export interface TodayStats {
  total: number
  /** Lịch hôm nay không tính hủy và không đến. */
  active: number
  cancelled: number
  noShow: number
  inClinic: number
  byStage: Record<AppointmentStage, number>
  /** Lịch còn ở bước "Đã đặt", sớm nhất trước. Đủ mọi lịch: danh sách chỉ hiện vài dòng đầu và ghi tổng số ở đáy. */
  upcoming: Appointment[]
}

export interface RoomStats {
  capacity: number
  occupied: number
  full: number
  empty: number
  total: number
}

export interface ClinicDashboardData {
  today: ClinicQueryState
  week: ClinicQueryState
  rooms: ClinicQueryState
  todayStats: TodayStats
  /** Lịch hôm qua, loại cả hủy và không đến. */
  yesterdayActive: number | undefined
  /** 7 ngày kết thúc hôm nay (`date` là `yyyy-MM-dd`), không tính lịch hủy. */
  weekly: { date: string; count: number }[]
  roomStats: RoomStats
  /** `undefined` khi chưa tải hoặc người dùng không có quyền xem khách. */
  patientsTotal: number | undefined
}

function queryState(query: {
  data: unknown
  isError: boolean
}): ClinicQueryState {
  return {
    isLoaded: query.data !== undefined,
    isError: query.isError && query.data === undefined,
  }
}

/**
 * Dữ liệu cho 4 ô cơ sở (`clinic-today-summary`, `-week-chart`, `-today-flow`, `-upcoming`) và
 * số "Tổng khách hàng" của ô `clinic-pharmacy`. Query nào không có ô dùng đến thì bị tắt.
 * Phiếu thuốc không lấy ở đây: `clinic-pharmacy` đã có dữ liệu từ `/dashboard/me`.
 */
export function useClinicDashboardData({
  widgets,
  clinicId,
}: {
  widgets: DashboardWidgetKey[]
  clinicId: string | null
}): ClinicDashboardData {
  const canPatients = useCan(PERMISSIONS.PATIENTS_READ)
  const has = (key: DashboardWidgetKey) => widgets.includes(key)
  const clinicParam = clinicId ?? undefined

  const today = useQuery({
    ...todayAppointmentsQueryOptions(clinicParam, {
      refetchIntervalMs: 60_000,
    }),
    enabled:
      Boolean(clinicId) &&
      (has("clinic-today-summary") ||
        has("clinic-today-flow") ||
        has("clinic-upcoming")),
  })

  const dayKey = toIsoDate(useNow())
  const weekRange = useMemo(() => {
    const day = parseISO(dayKey)
    return {
      from: startOfDay(subDays(day, 6)),
      to: endOfDay(day),
      yesterday: toIsoDate(subDays(day, 1)),
    }
  }, [dayKey])
  const week = useQuery({
    ...weekAppointmentsQueryOptions({
      clinicId: clinicParam,
      from: weekRange.from.toISOString(),
      to: weekRange.to.toISOString(),
    }),
    enabled:
      Boolean(clinicId) &&
      (has("clinic-week-chart") || has("clinic-today-summary")),
    refetchInterval: 60_000,
  })

  const patients = useQuery({
    ...patientListQueryOptions({ clinicId: clinicParam, page: 1, limit: 1 }),
    // Danh sách hồ sơ giữ dữ liệu cũ khi tải trang; dashboard chỉ lấy tổng của cơ sở hiện tại.
    placeholderData: undefined,
    // Tổng khách hàng chỉ hiện ở dạng gọn của ô phiếu thuốc (trang có cả ô tổng quan).
    enabled:
      Boolean(clinicId) &&
      canPatients &&
      has("clinic-pharmacy") &&
      has("clinic-today-summary"),
  })

  const rooms = useQuery({
    ...roomBoardQueryOptions(clinicId),
    enabled: Boolean(clinicId) && has("clinic-today-summary"),
  })

  const todayStats = useMemo<TodayStats>(() => {
    const list = today.data ?? []
    const byStage = Object.fromEntries(
      FLOW_STEPS.map((step) => [step.stage, 0])
    ) as Record<AppointmentStage, number>
    let cancelled = 0
    let noShow = 0
    for (const a of list) {
      if (a.status === "CANCELLED") cancelled++
      else if (a.status === "NO_SHOW") noShow++
      if (a.stage) byStage[a.stage]++
    }
    const inClinic = IN_CLINIC_STAGES.reduce(
      (sum, stage) => sum + byStage[stage],
      0
    )
    const upcoming = list
      .filter((a) => a.stage === "booked")
      .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
    return {
      total: list.length,
      active: list.length - cancelled - noShow,
      cancelled,
      noShow,
      inClinic,
      byStage,
      upcoming,
    }
  }, [today.data])

  const { weekly, yesterdayActive } = useMemo(() => {
    const days = eachDayOfInterval({ start: weekRange.from, end: weekRange.to })
    const counts = new Map(days.map((d) => [toIsoDate(d), 0]))
    let yesterday = 0
    for (const a of week.data ?? []) {
      if (a.status === "CANCELLED") continue
      const key = toIsoDate(new Date(a.scheduledAt))
      if (counts.has(key)) counts.set(key, counts.get(key)! + 1)
      if (key === weekRange.yesterday && a.status !== "NO_SHOW") yesterday++
    }
    return {
      weekly: Array.from(counts, ([date, count]) => ({ date, count })),
      yesterdayActive: week.data === undefined ? undefined : yesterday,
    }
  }, [week.data, weekRange])

  const roomStats = useMemo<RoomStats>(() => {
    const list = rooms.data ?? []
    return {
      capacity: list.reduce((s, r) => s + r.capacity, 0),
      occupied: list.reduce((s, r) => s + r.occupiedCount, 0),
      full: list.filter((r) => r.status === "FULL").length,
      empty: list.filter((r) => r.status === "EMPTY").length,
      total: list.length,
    }
  }, [rooms.data])

  return {
    today: queryState(today),
    week: queryState(week),
    rooms: queryState(rooms),
    todayStats,
    yesterdayActive,
    weekly,
    roomStats,
    patientsTotal: patients.data?.meta.total,
  }
}
