import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"

import type {
  Floor,
  FloorPayload,
  MoveBedPayload,
  MoveBedResult,
  Room,
  RoomBoardItem,
  RoomOption,
  RoomOptionsSlot,
  RoomPayload,
  RoomType,
  RoomTypePayload,
} from "../types/room"

export async function fetchRoomBoard(
  clinicId: string
): Promise<RoomBoardItem[]> {
  const { data } = await httpService.get<RoomBoardItem[]>(
    API_PATHS.rooms.board,
    { params: { clinicId } }
  )
  return data
}

export async function fetchRoomOptions(
  clinicId: string,
  slot?: RoomOptionsSlot | null
): Promise<RoomOption[]> {
  const { data } = await httpService.get<RoomOption[]>(
    API_PATHS.rooms.options,
    {
      params: {
        clinicId,
        ...(slot
          ? {
              from: slot.from,
              to: slot.to,
              excludeAppointmentId: slot.excludeAppointmentId,
            }
          : {}),
      },
    }
  )
  return data
}

export async function fetchRooms(clinicId: string): Promise<Room[]> {
  const { data } = await httpService.get<Room[]>(API_PATHS.rooms.list, {
    params: { clinicId },
  })
  return data
}

export async function createRoom(payload: RoomPayload): Promise<Room> {
  const { data } = await httpService.post<Room>(API_PATHS.rooms.create, payload)
  return data
}

export async function updateRoom(
  id: string,
  payload: RoomPayload
): Promise<Room> {
  const { data } = await httpService.patch<Room>(
    API_PATHS.rooms.update(id),
    payload
  )
  return data
}

export async function deleteRoom(id: string): Promise<void> {
  await httpService.delete(API_PATHS.rooms.delete(id))
}

export async function fetchRoomTypes(): Promise<RoomType[]> {
  const { data } = await httpService.get<RoomType[]>(API_PATHS.roomTypes.list)
  return data
}

export async function createRoomType(
  payload: RoomTypePayload
): Promise<RoomType> {
  const { data } = await httpService.post<RoomType>(
    API_PATHS.roomTypes.create,
    payload
  )
  return data
}

export async function updateRoomType(
  id: string,
  payload: RoomTypePayload
): Promise<RoomType> {
  const { data } = await httpService.patch<RoomType>(
    API_PATHS.roomTypes.update(id),
    payload
  )
  return data
}

export async function deleteRoomType(id: string): Promise<void> {
  await httpService.delete(API_PATHS.roomTypes.delete(id))
}

export async function fetchFloors(clinicId: string): Promise<Floor[]> {
  const { data } = await httpService.get<Floor[]>(API_PATHS.floors.list, {
    params: { clinicId },
  })
  return data
}

export async function createFloor(payload: FloorPayload): Promise<Floor> {
  const { data } = await httpService.post<Floor>(
    API_PATHS.floors.create,
    payload
  )
  return data
}

export async function updateFloor(
  id: string,
  payload: FloorPayload
): Promise<Floor> {
  const { data } = await httpService.patch<Floor>(
    API_PATHS.floors.update(id),
    payload
  )
  return data
}

export async function deleteFloor(id: string): Promise<void> {
  await httpService.delete(API_PATHS.floors.delete(id))
}

export async function moveBed(
  id: string,
  payload: MoveBedPayload
): Promise<MoveBedResult> {
  const { data } = await httpService.post<MoveBedResult>(
    API_PATHS.beds.move(id),
    payload
  )
  return data
}
