import type { FormSelectOption } from "@/components/FieldCustom/FormSelect"

import type { RoomOption } from "../types/room"

/** Giá trị "không xếp phòng" trong ô chọn (Select không nhận chuỗi rỗng). */
export const NO_ROOM_VALUE = "__none__"

/** Ô chọn phòng: kèm loại và số người đang ở để lễ tân thấy phòng nào còn chỗ. */
export function buildRoomSelectOptions(
  rooms: readonly RoomOption[]
): FormSelectOption[] {
  return [
    { value: NO_ROOM_VALUE, label: "Không xếp phòng" },
    ...rooms.map((room) => ({
      value: room.id,
      label: `${room.name} · ${room.floorName ?? room.roomTypeName} (${room.occupiedCount}/${room.capacity})`,
    })),
  ]
}

/**
 * Ô chọn giường của phòng tính theo giường. Giường có người ghi rõ để tránh chọn nhầm;
 * giường mà chính lịch này đang nằm thì không tính là "có người".
 */
export function buildBedSelectOptions(
  room: RoomOption | undefined,
  ownBedId: string | null
): FormSelectOption[] {
  if (!room?.hasBeds) return []
  return room.beds.map((bed) => ({
    value: bed.id,
    label:
      bed.occupied && bed.id !== ownBedId
        ? `${bed.name} (đang có người)`
        : bed.name,
  }))
}
