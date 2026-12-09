import { NO_FLOOR_VALUE, NO_ROOM_DOCTOR_VALUE } from "../constants/room"
import type { FloorFormValues } from "../schemas/floor-form"
import type { RoomFormValues } from "../schemas/room-form"
import type { RoomTypeFormValues } from "../schemas/room-type-form"
import type {
  FloorPayload,
  RoomDrawStyle,
  RoomPayload,
  RoomTypePayload,
} from "../types/room"

export function mapRoomTypeFormValuesToPayload(
  values: RoomTypeFormValues
): RoomTypePayload {
  return {
    name: values.name,
    hasBeds: values.hasBeds,
    drawStyle: values.drawStyle,
    forAppointments: values.forAppointments,
  }
}

export function mapFloorFormValuesToPayload(
  values: FloorFormValues,
  clinicId?: string
): FloorPayload {
  return {
    ...(clinicId ? { clinicId } : {}),
    name: values.name,
    sortOrder: values.sortOrder,
  }
}

/**
 * Loại tính theo giường gửi danh sách giường; loại còn lại gửi sức chứa.
 * Hình vẽ trùng mặc định của loại thì gửi null, để phòng tiếp tục đi theo loại phòng.
 */
export function mapRoomFormValuesToPayload(
  values: RoomFormValues,
  typeDrawStyle: RoomDrawStyle | undefined,
  clinicId?: string
): RoomPayload {
  return {
    ...(clinicId ? { clinicId } : {}),
    drawStyle: values.drawStyle === typeDrawStyle ? null : values.drawStyle,
    roomTypeId: values.roomTypeId,
    floorId:
      values.floorId && values.floorId !== NO_FLOOR_VALUE
        ? values.floorId
        : null,
    name: values.name,
    doctorId:
      values.doctorId && values.doctorId !== NO_ROOM_DOCTOR_VALUE
        ? values.doctorId
        : null,
    note: values.note,
    isActive: values.isActive,
    ...(values.hasBeds
      ? {
          beds: values.beds.map((bed) => ({
            ...(bed.bedId ? { id: bed.bedId } : {}),
            name: bed.name,
          })),
        }
      : { capacity: values.capacity }),
  }
}
