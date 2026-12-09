import { z } from "zod"

import { ROOM_DRAW_STYLES } from "../types/room"
import { normalizeNameKey } from "../utils/room-form"

/** Khớp `CreateRoomTypeDto.name` (`@MaxLength(100)`). */
export const ROOM_TYPE_NAME_MAX = 100

export const roomTypeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên loại phòng")
    .max(
      ROOM_TYPE_NAME_MAX,
      `Tên loại phòng tối đa ${ROOM_TYPE_NAME_MAX} ký tự`
    ),
  hasBeds: z.boolean(),
  drawStyle: z.enum(ROOM_DRAW_STYLES, { message: "Vui lòng chọn hình vẽ" }),
  forAppointments: z.boolean(),
})

export type RoomTypeFormInput = z.input<typeof roomTypeFormSchema>
export type RoomTypeFormValues = z.output<typeof roomTypeFormSchema>

export const roomTypeFormDefaultValues: RoomTypeFormInput = {
  name: "",
  hasBeds: false,
  drawStyle: "BED",
  forAppointments: false,
}

export interface RoomTypeFormContext {
  /** Tên các loại phòng khác (trừ loại đang sửa). */
  otherNames: readonly string[]
}

/** Thêm kiểm tra theo dữ liệu đang có: tên không trùng (BE cũng chặn). */
export function buildRoomTypeFormSchema(context: RoomTypeFormContext) {
  const taken = new Set(context.otherNames.map(normalizeNameKey))
  return roomTypeFormSchema.superRefine((data, ctx) => {
    if (taken.has(normalizeNameKey(data.name))) {
      ctx.addIssue({
        code: "custom",
        message: "Tên loại phòng đã tồn tại",
        path: ["name"],
      })
    }
  })
}
