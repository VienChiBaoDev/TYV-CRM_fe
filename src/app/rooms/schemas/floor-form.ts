import { z } from "zod"

import { normalizeNameKey } from "../utils/room-form"

/** Khớp `CreateFloorDto` (`name` ≤100, `sortOrder` 0–1000). */
export const FLOOR_NAME_MAX = 100
export const FLOOR_SORT_ORDER_MAX = 1000

export const floorFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên tầng")
    .max(FLOOR_NAME_MAX, `Tên tầng tối đa ${FLOOR_NAME_MAX} ký tự`),
  /** Số nhỏ = tầng thấp, nằm dưới cùng trên sơ đồ. */
  sortOrder: z.coerce
    .number({ message: "Thứ tự phải là số" })
    .int("Thứ tự là số nguyên")
    .min(0, "Thứ tự không được âm")
    .max(FLOOR_SORT_ORDER_MAX, `Thứ tự tối đa ${FLOOR_SORT_ORDER_MAX}`),
})

export type FloorFormInput = z.input<typeof floorFormSchema>
export type FloorFormValues = z.output<typeof floorFormSchema>

export const floorFormDefaultValues: FloorFormInput = {
  name: "",
  sortOrder: 1,
}

export interface FloorFormContext {
  /** Tên các tầng khác của cùng cơ sở (trừ tầng đang sửa). */
  otherNames: readonly string[]
}

/** Thêm kiểm tra theo dữ liệu đang có: tên tầng không trùng trong cơ sở (BE cũng chặn). */
export function buildFloorFormSchema(context: FloorFormContext) {
  const taken = new Set(context.otherNames.map(normalizeNameKey))
  return floorFormSchema.superRefine((data, ctx) => {
    if (taken.has(normalizeNameKey(data.name))) {
      ctx.addIssue({
        code: "custom",
        message: "Tên tầng đã tồn tại ở cơ sở này",
        path: ["name"],
      })
    }
  })
}
