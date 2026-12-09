import type { FloorFormInput } from "../schemas/floor-form"
import type { RoomFormInput } from "../schemas/room-form"
import type { RoomTypeFormInput } from "../schemas/room-type-form"
import type { Floor, Room, RoomType } from "../types/room"

/** Khoá so sánh tên giường: không phân biệt hoa thường, kể cả chữ có dấu (như BE). */
export function normalizeNameKey(name: string): string {
  return name.trim().normalize("NFC").toLocaleLowerCase("vi")
}

/** Tên gợi ý cho giường mới: "Giường n" với n chưa dùng. */
export function suggestBedName(existingNames: readonly string[]): string {
  const used = new Set(existingNames.map(normalizeNameKey))
  let index = existingNames.length + 1
  while (used.has(normalizeNameKey(`Giường ${index}`))) index += 1
  return `Giường ${index}`
}

export function mapRoomTypeToFormValues(roomType: RoomType): RoomTypeFormInput {
  return {
    name: roomType.name,
    hasBeds: roomType.hasBeds,
    drawStyle: roomType.drawStyle,
    forAppointments: roomType.forAppointments,
  }
}

export function mapFloorToFormValues(floor: Floor): FloorFormInput {
  return { name: floor.name, sortOrder: floor.sortOrder }
}

/** Tên giường ở phòng đích: giữ tên cũ nếu chưa trùng, trùng thì gợi ý "Giường n". */
export function suggestMovedBedName(
  currentName: string,
  targetBedNames: readonly string[]
): string {
  const used = new Set(targetBedNames.map(normalizeNameKey))
  if (!used.has(normalizeNameKey(currentName))) return currentName
  return suggestBedName(targetBedNames)
}

export function mapRoomToFormValues(room: Room): RoomFormInput {
  return {
    name: room.name,
    roomTypeId: room.roomType.id,
    floorId: room.floor?.id ?? "",
    hasBeds: room.roomType.hasBeds,
    drawStyle: room.drawStyle ?? room.roomType.drawStyle,
    capacity: room.capacity ?? 1,
    doctorId: room.doctor?.id ?? "",
    note: room.note ?? "",
    isActive: room.isActive,
    beds: room.beds.map((bed) => ({
      bedId: bed.id,
      name: bed.name,
      occupied: bed.occupied,
    })),
  }
}
