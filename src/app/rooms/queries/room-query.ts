import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import {
  fetchFloors,
  fetchRoomBoard,
  fetchRoomOptions,
  fetchRooms,
  fetchRoomTypes,
} from "../services/room-api"
import type { RoomOptionsSlot } from "../types/room"

/** Sơ đồ phòng tự làm mới định kỳ: người khác tiếp nhận hoặc xong lịch thì phòng đổi. */
const ROOM_BOARD_REFETCH_MS = 60_000

export const roomKeys = {
  all: ["rooms"] as const,
  list: (clinicId: string | null) =>
    [...roomKeys.all, "list", clinicId] as const,
  options: (clinicId: string | null, slot?: RoomOptionsSlot | null) =>
    [...roomKeys.all, "options", clinicId, slot ?? null] as const,
  board: (clinicId: string | null) =>
    [...roomKeys.all, "board", clinicId] as const,
}

export const roomTypeKeys = {
  all: ["room-types"] as const,
  list: () => [...roomTypeKeys.all, "list"] as const,
}

export const floorKeys = {
  all: ["floors"] as const,
  list: (clinicId: string | null) =>
    [...floorKeys.all, "list", clinicId] as const,
}

export function floorListQueryOptions(clinicId: string | null) {
  return queryOptions({
    queryKey: floorKeys.list(clinicId),
    queryFn: () => fetchFloors(clinicId ?? ""),
    enabled: Boolean(clinicId),
    staleTime: 60_000,
  })
}

export function roomBoardQueryOptions(clinicId: string | null) {
  return queryOptions({
    queryKey: roomKeys.board(clinicId),
    queryFn: () => fetchRoomBoard(clinicId ?? ""),
    enabled: Boolean(clinicId),
    refetchInterval: ROOM_BOARD_REFETCH_MS,
  })
}

/**
 * Ô chọn phòng. Có `slot` = đang đặt lịch: chỗ tính theo lịch đã đặt chồng giờ.
 * Giữ dữ liệu cũ khi đổi giờ để ô chọn không nháy trống.
 */
export function roomOptionsQueryOptions(
  clinicId: string | null,
  enabled = true,
  slot?: RoomOptionsSlot | null
) {
  return queryOptions({
    queryKey: roomKeys.options(clinicId, slot),
    queryFn: () => fetchRoomOptions(clinicId ?? "", slot),
    enabled: enabled && Boolean(clinicId),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  })
}

export function roomListQueryOptions(clinicId: string | null) {
  return queryOptions({
    queryKey: roomKeys.list(clinicId),
    queryFn: () => fetchRooms(clinicId ?? ""),
    enabled: Boolean(clinicId),
  })
}

export function roomTypeListQueryOptions() {
  return queryOptions({
    queryKey: roomTypeKeys.list(),
    queryFn: fetchRoomTypes,
    staleTime: 60_000,
  })
}
