import { queryOptions } from "@tanstack/react-query"

import {
  fetchFloors,
  fetchRoomBoard,
  fetchRoomOptions,
  fetchRooms,
  fetchRoomTypes,
} from "../services/room-api"

/** Sơ đồ phòng tự làm mới định kỳ: người khác tiếp nhận hoặc xong lịch thì phòng đổi. */
const ROOM_BOARD_REFETCH_MS = 60_000

export const roomKeys = {
  all: ["rooms"] as const,
  list: (clinicId: string | null) =>
    [...roomKeys.all, "list", clinicId] as const,
  options: (clinicId: string | null) =>
    [...roomKeys.all, "options", clinicId] as const,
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

export function roomOptionsQueryOptions(
  clinicId: string | null,
  enabled = true
) {
  return queryOptions({
    queryKey: roomKeys.options(clinicId),
    queryFn: () => fetchRoomOptions(clinicId ?? ""),
    enabled: enabled && Boolean(clinicId),
    staleTime: 30_000,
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
