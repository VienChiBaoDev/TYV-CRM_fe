import type { FormSelectOption } from "@/components/FieldCustom/FormSelect"

import type { RoomOption } from "../types/room"

/** Giá trị "không xếp phòng" trong ô chọn (Select không nhận chuỗi rỗng). */
export const NO_ROOM_VALUE = "__none__"

/**
 * Số chỗ trong ô chọn tính theo gì:
 * - `slot`: lịch chồng giờ và giường đang có người (đặt / sửa lịch chưa tiếp nhận). Chỗ kín thì khoá.
 * - `now`: người đang nằm (chuyển phòng cho bệnh nhân đã tiếp nhận). Chỉ ghi chú, không khoá.
 */
export type RoomOccupancyBasis = "slot" | "now"

/** Ô chọn phòng: kèm loại và số chỗ đã dùng để lễ tân thấy phòng nào còn chỗ. */
export function buildRoomSelectOptions(
  rooms: readonly RoomOption[],
  basis: RoomOccupancyBasis
): FormSelectOption[] {
  return [
    { value: NO_ROOM_VALUE, label: "Không xếp phòng" },
    ...rooms.map((room) => {
      const full = basis === "slot" && room.occupiedCount >= room.capacity
      return {
        value: room.id,
        label: `${room.name} · ${room.floorName ?? room.roomTypeName} (${room.occupiedCount}/${room.capacity})${full ? " · hết chỗ" : ""}`,
        disabled: full,
      }
    }),
  ]
}

/**
 * Ô chọn giường của phòng tính theo giường. Giường bận ghi rõ để tránh chọn nhầm; khi đặt lịch
 * thì khoá luôn. Giường mà chính lịch này đang nằm thì không tính là bận.
 */
export function buildBedSelectOptions(
  room: RoomOption | undefined,
  ownBedId: string | null,
  basis: RoomOccupancyBasis
): FormSelectOption[] {
  if (!room?.hasBeds) return []
  return room.beds.map((bed) => {
    const busy = bed.occupied && bed.id !== ownBedId
    if (!busy) return { value: bed.id, label: bed.name }
    const reason =
      bed.hasPatient || basis === "now" ? "đang có người" : "đã có lịch"
    return {
      value: bed.id,
      label: `${bed.name} (${reason})`,
      disabled: basis === "slot",
    }
  })
}
