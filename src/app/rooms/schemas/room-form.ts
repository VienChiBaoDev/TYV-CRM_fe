import { z } from "zod"

import { ROOM_DRAW_STYLES } from "../types/room"
import { normalizeNameKey } from "../utils/room-form"

/** Giới hạn khớp `CreateRoomDto` / `RoomBedDto` ở BE. */
export const ROOM_NAME_MAX = 100
export const ROOM_NOTE_MAX = 500
export const ROOM_CAPACITY_MAX = 1000
export const ROOM_BEDS_MAX = 200
export const BED_NAME_MAX = 50

const roomBedFormSchema = z.object({
  /** Giường đã có; giường mới thì không có. Không đặt tên `id`: useFieldArray dùng `id` làm key riêng. */
  bedId: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên giường")
    .max(BED_NAME_MAX, `Tên giường tối đa ${BED_NAME_MAX} ký tự`),
  /** Chỉ để hiển thị: giường đang có người thì không cho xoá. */
  occupied: z.boolean(),
})

export const roomFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên phòng")
    .max(ROOM_NAME_MAX, `Tên phòng tối đa ${ROOM_NAME_MAX} ký tự`),
  roomTypeId: z.string().min(1, "Vui lòng chọn loại phòng"),
  /** "" hoặc NO_FLOOR_VALUE = chưa xếp tầng. */
  floorId: z.string(),
  /** Theo loại phòng đang chọn: quyết định dùng giường hay sức chứa. */
  hasBeds: z.boolean(),
  /** Hình vẽ của phòng; mặc định lấy theo loại phòng khi chọn loại. */
  drawStyle: z.enum(ROOM_DRAW_STYLES, { message: "Vui lòng chọn hình vẽ" }),
  /** Chỉ kiểm khi phòng tính theo sức chứa (xem `buildRoomFormSchema`). */
  capacity: z.coerce.number({ message: "Sức chứa phải là số" }),
  doctorId: z.string(),
  note: z
    .string()
    .trim()
    .max(ROOM_NOTE_MAX, `Ghi chú tối đa ${ROOM_NOTE_MAX} ký tự`),
  isActive: z.boolean(),
  beds: z
    .array(roomBedFormSchema)
    .max(ROOM_BEDS_MAX, `Tối đa ${ROOM_BEDS_MAX} giường mỗi phòng`),
})

export type RoomFormInput = z.input<typeof roomFormSchema>
export type RoomFormValues = z.output<typeof roomFormSchema>

export const roomFormDefaultValues: RoomFormInput = {
  name: "",
  roomTypeId: "",
  floorId: "",
  hasBeds: false,
  drawStyle: "BED",
  capacity: 1,
  doctorId: "",
  note: "",
  isActive: true,
  beds: [],
}

export interface RoomFormContext {
  /** Tên các phòng khác cùng cơ sở (trừ phòng đang sửa). */
  otherRoomNames: readonly string[]
  /** Số người đang ở (0 khi thêm mới). */
  occupiedCount: number
}

/**
 * Thêm kiểm tra phụ thuộc dữ liệu đang có. Cùng luật với BE (`room.service.ts`, `room.rules.ts`):
 * tên không trùng trong cơ sở, sức chứa 1–1000 và không nhỏ hơn số người đang ở,
 * không ngừng sử dụng khi có người, tên giường không trùng trong phòng.
 */
export function buildRoomFormSchema(context: RoomFormContext) {
  const takenNames = new Set(context.otherRoomNames.map(normalizeNameKey))
  return roomFormSchema.superRefine((data, ctx) => {
    if (takenNames.has(normalizeNameKey(data.name))) {
      ctx.addIssue({
        code: "custom",
        message: "Tên phòng đã tồn tại ở cơ sở này",
        path: ["name"],
      })
    }

    if (!data.isActive && context.occupiedCount > 0) {
      ctx.addIssue({
        code: "custom",
        message: "Phòng đang có bệnh nhân, không thể ngừng sử dụng",
        path: ["isActive"],
      })
    }

    if (!data.hasBeds) {
      const { capacity } = data
      if (
        !Number.isInteger(capacity) ||
        capacity < 1 ||
        capacity > ROOM_CAPACITY_MAX
      ) {
        ctx.addIssue({
          code: "custom",
          message: `Sức chứa là số nguyên từ 1 đến ${ROOM_CAPACITY_MAX}`,
          path: ["capacity"],
        })
      } else if (capacity < context.occupiedCount) {
        ctx.addIssue({
          code: "custom",
          message: `Sức chứa không được nhỏ hơn số người đang ở (${context.occupiedCount})`,
          path: ["capacity"],
        })
      }
      return
    }

    const seen = new Set<string>()
    data.beds.forEach((bed, index) => {
      const key = normalizeNameKey(bed.name)
      if (!key) return
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          message: "Tên giường bị trùng",
          path: ["beds", index, "name"],
        })
      }
      seen.add(key)
    })
  })
}
