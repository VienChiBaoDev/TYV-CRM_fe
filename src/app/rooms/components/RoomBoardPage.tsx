import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { formatTimeVi } from "@/lib/date-vi"
import { cn } from "@/lib/utils"

import { ROOM_STATUS_STYLE, UNASSIGNED_FLOOR_LABEL } from "../constants/room"
import { roomBoardQueryOptions } from "../queries/room-query"
import type { RoomOccupancyStatus } from "../types/room"
import {
  formatCapacitySummary,
  getPressureColor,
  groupRoomsByFloor,
  summarizeCapacity,
  type FloorGroup,
} from "../utils/room-plan"
import { RoomPlanCard } from "./RoomPlanCard"

const ALL = "all"

const STATUS_FILTERS: { value: RoomOccupancyStatus; label: string }[] = [
  { value: "EMPTY", label: "Trống" },
  { value: "AVAILABLE", label: "Còn chỗ" },
  { value: "FULL", label: "Kín" },
]

function floorLabel(group: FloorGroup): string {
  return group.floor?.name ?? UNASSIGNED_FLOOR_LABEL
}

function FloorSection({ group }: { group: FloorGroup }) {
  const summary = summarizeCapacity(group.rooms)
  const fill =
    summary.capacity > 0
      ? Math.round((summary.occupied / summary.capacity) * 100)
      : 0

  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-sm font-bold text-slate-800">
          {floorLabel(group)}
        </h2>
        <span className="text-xs text-muted-foreground">
          {group.rooms.length} phòng · {formatCapacitySummary(summary)}
        </span>
        <span className="h-1 w-32 overflow-hidden rounded-full bg-slate-200">
          <span
            className={cn(
              "block h-full rounded-full",
              getPressureColor(summary.occupied, summary.capacity)
            )}
            style={{ width: `${fill}%` }}
          />
        </span>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 p-3 md:grid-cols-2 xl:grid-cols-3">
          {group.rooms.map((room) => (
            <RoomPlanCard key={room.id} room={room} />
          ))}
        </div>
        {/* Hành lang chung của tầng: cửa các phòng quay ra đây. */}
        <div className="flex h-6 items-center justify-center border-t border-slate-200 bg-slate-100 text-[10px] tracking-[0.3em] text-slate-400 uppercase">
          Hành lang
        </div>
      </div>
    </section>
  )
}

export function RoomBoardPage() {
  const { activeClinicId, activeClinic } = useActiveClinic()
  const [floorFilter, setFloorFilter] = useState<string>(ALL)
  const [statusFilter, setStatusFilter] = useState<RoomOccupancyStatus | null>(
    null
  )

  const {
    data: rooms = [],
    isLoading,
    dataUpdatedAt,
  } = useQuery(roomBoardQueryOptions(activeClinicId))

  const floorGroups = useMemo(() => groupRoomsByFloor(rooms), [rooms])
  // Tab tầng đọc từ thấp lên cao; nội dung vẽ tầng cao ở trên.
  const floorTabs = useMemo(() => [...floorGroups].reverse(), [floorGroups])

  const visibleGroups = useMemo(
    () =>
      floorGroups
        .filter((group) => floorFilter === ALL || group.key === floorFilter)
        .map((group) => ({
          ...group,
          rooms: statusFilter
            ? group.rooms.filter((room) => room.status === statusFilter)
            : group.rooms,
        }))
        .filter((group) => group.rooms.length > 0),
    [floorGroups, floorFilter, statusFilter]
  )

  const statusCounts = useMemo(() => {
    const counts: Record<RoomOccupancyStatus, number> = {
      EMPTY: 0,
      AVAILABLE: 0,
      FULL: 0,
    }
    for (const room of rooms) counts[room.status] += 1
    return counts
  }, [rooms])

  const totals = summarizeCapacity(rooms)
  const updatedAt = dataUpdatedAt ? formatTimeVi(new Date(dataUpdatedAt)) : null

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#e8ece9]">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-4">
        <PageHeader
          title="Sơ đồ phòng"
          description={[
            activeClinic?.name,
            updatedAt ? `cập nhật ${updatedAt}` : null,
            "tự làm mới mỗi phút",
          ]
            .filter(Boolean)
            .join(" · ")}
          actions={
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((item) => {
                const active = statusFilter === item.value
                const style = ROOM_STATUS_STYLE[item.value]
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(active ? null : item.value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition",
                      style.badge,
                      active
                        ? "ring-2 ring-emerald-600 ring-offset-1"
                        : "hover:brightness-95"
                    )}
                  >
                    <span className={cn("h-2 w-2 rounded-full", style.dot)} />
                    {item.label} {statusCounts[item.value]}
                  </button>
                )
              })}
            </div>
          }
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap gap-0.5 rounded-xl border border-slate-200 bg-white p-1">
            {[
              { key: ALL, label: "Tất cả tầng", summary: totals },
              ...floorTabs.map((group) => ({
                key: group.key,
                label: floorLabel(group),
                summary: summarizeCapacity(group.rooms),
              })),
            ].map((tab) => {
              const free = tab.summary.capacity - tab.summary.occupied
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={floorFilter === tab.key}
                  onClick={() => setFloorFilter(tab.key)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs transition",
                    floorFilter === tab.key
                      ? "bg-emerald-700 font-semibold text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {tab.label}
                  <span className="ml-1.5 opacity-80">{free} trống</span>
                </button>
              )
            })}
          </div>
          <span className="text-xs text-muted-foreground">
            {formatCapacitySummary(totals)}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-6">
          {isLoading ? (
            <Skeleton className="h-72 rounded-2xl" />
          ) : rooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-white px-4 py-12 text-center text-sm text-muted-foreground">
              Chưa có phòng nào ở cơ sở này. Người có quyền Quản lý phòng thêm
              tầng và phòng ở Quản trị › Quản lý phòng.
            </div>
          ) : visibleGroups.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-white px-4 py-8 text-center text-sm text-muted-foreground">
              Không có phòng nào khớp bộ lọc.
            </div>
          ) : (
            visibleGroups.map((group) => (
              <FloorSection key={group.key} group={group} />
            ))
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-5 rounded-sm border-[1.5px] border-rose-400 bg-rose-100" />
            Có người (tên + bác sĩ khám + thời gian đã ở phòng)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-5 rounded-sm border-[1.5px] border-dashed border-green-400 bg-green-50" />
            Trống
          </span>
          <span>
            Số tròn: số giường/chỗ · Rê chuột vào giường để xem chi tiết
          </span>
        </div>
      </section>
    </div>
  )
}
