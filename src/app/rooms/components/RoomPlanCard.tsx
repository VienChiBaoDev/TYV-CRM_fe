import { cn } from "@/lib/utils"

import { getRoomStatusLabel, ROOM_STATUS_STYLE } from "../constants/room"
import type { RoomBoardItem } from "../types/room"
import { buildPlanSlots, shortenPersonName } from "../utils/room-plan"
import { RoomPlan } from "./RoomPlan"

/** Một phòng trên sơ đồ: tiêu đề, trạng thái, BS phụ trách và bản vẽ thu nhỏ. */
export function RoomPlanCard({ room }: { room: RoomBoardItem }) {
  const { slots, unplaced } = buildPlanSlots(room)
  const style = ROOM_STATUS_STYLE[room.status]
  const statusText =
    room.capacity === 0 && room.roomType.hasBeds
      ? "Chưa có giường"
      : `${getRoomStatusLabel(room.status, room.roomType.hasBeds)} ${room.occupiedCount}/${room.capacity}`

  return (
    <article className="min-w-0">
      <header className="mb-0.5 flex items-center justify-between gap-2">
        <h3 className="truncate text-[13px] font-semibold text-slate-800">
          {room.name}
        </h3>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
            style.badge
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
          {statusText}
        </span>
      </header>
      <p className="mb-1 truncate text-[11px] text-muted-foreground">
        {room.roomType.name}
        {" · "}
        {room.doctor
          ? `BS phụ trách: ${room.doctor.fullName}`
          : "Chưa có BS phụ trách"}
        {room.note ? ` · ${room.note}` : ""}
      </p>
      <RoomPlan room={room} slots={slots} />
      {unplaced.length > 0 ? (
        <p className="mt-1 text-[11px] text-amber-700">
          Chưa xếp chỗ:{" "}
          {unplaced
            .map((occupant) => shortenPersonName(occupant.patient.fullName))
            .join(", ")}
        </p>
      ) : null}
    </article>
  )
}
