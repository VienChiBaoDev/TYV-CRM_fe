import { z } from "zod"

import { normalizeNameKey } from "../utils/room-form"
import { BED_NAME_MAX } from "./room-form"

export const moveBedFormSchema = z.object({
  bedId: z.string().min(1, "Vui lòng chọn giường"),
  roomId: z.string().min(1, "Vui lòng chọn phòng đích"),
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên giường")
    .max(BED_NAME_MAX, `Tên giường tối đa ${BED_NAME_MAX} ký tự`),
})

export type MoveBedFormInput = z.input<typeof moveBedFormSchema>
export type MoveBedFormValues = z.output<typeof moveBedFormSchema>

export const moveBedFormDefaultValues: MoveBedFormInput = {
  bedId: "",
  roomId: "",
  name: "",
}

export interface MoveBedFormContext {
  /** Tên giường hiện có theo từng phòng đích. */
  bedNamesByRoom: ReadonlyMap<string, readonly string[]>
}

/** Thêm kiểm tra: tên giường không trùng ở phòng đích (BE cũng chặn). */
export function buildMoveBedFormSchema(context: MoveBedFormContext) {
  return moveBedFormSchema.superRefine((data, ctx) => {
    const taken = (context.bedNamesByRoom.get(data.roomId) ?? []).map(
      normalizeNameKey
    )
    if (taken.includes(normalizeNameKey(data.name))) {
      ctx.addIssue({
        code: "custom",
        message: "Phòng đích đã có giường tên này",
        path: ["name"],
      })
    }
  })
}
