import { parseFormDatetime } from "@/lib/date-vi"
import { z } from "zod"
import { STAFF_SHIFT_TYPES } from "../services/staffShiftService"

export const staffShiftFormSchema = z
  .object({
    type: z.enum(STAFF_SHIFT_TYPES),
    startAt: z.string().min(1, "Vui lòng chọn giờ bắt đầu"),
    endAt: z.string().min(1, "Vui lòng chọn giờ kết thúc"),
    note: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const start = parseFormDatetime(data.startAt)
    const end = parseFormDatetime(data.endAt)
    if (!start || !end) return
    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Giờ kết thúc phải sau giờ bắt đầu",
        path: ["endAt"],
      })
    }
  })

export type StaffShiftFormValues = z.infer<typeof staffShiftFormSchema>

/** Các khung giờ trong một ngày (vd. ca sáng + chiều), "HH:mm". */
const shiftSlotsSchema = z
  .array(
    z
      .object({
        startTime: z.string().min(1, "Vui lòng chọn giờ bắt đầu"),
        endTime: z.string().min(1, "Vui lòng chọn giờ kết thúc"),
      })
      .refine((s) => s.endTime > s.startTime, {
        message: "Giờ kết thúc phải sau giờ bắt đầu",
        path: ["endTime"],
      })
  )
  .min(1, "Cần ít nhất một khung giờ")
  .superRefine((slots, ctx) => {
    // "HH:mm" so sánh chuỗi đúng thứ tự thời gian
    slots.forEach((a, i) => {
      const clash = slots.some(
        (b, j) => j < i && a.startTime < b.endTime && b.startTime < a.endTime
      )
      if (clash) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Khung giờ bị chồng với khung giờ khác",
          path: [i, "startTime"],
        })
      }
    })
  })

export type ShiftSlot = z.infer<typeof shiftSlotsSchema>[number]

export const bulkStaffShiftFormSchema = z.object({
  scope: z.enum(["week", "month"]),
  weekdays: z.array(z.number()).min(1, "Chọn ít nhất một thứ"),
  slots: shiftSlotsSchema,
  type: z.enum(STAFF_SHIFT_TYPES),
  note: z.string().optional(),
})

export type BulkFormValues = z.infer<typeof bulkStaffShiftFormSchema>

/** Tạo ca cho một ngày, có thể nhiều khung giờ. */
export const dayStaffShiftFormSchema = z.object({
  date: z.string().min(1, "Vui lòng chọn ngày"),
  slots: shiftSlotsSchema,
  type: z.enum(STAFF_SHIFT_TYPES),
  note: z.string().optional(),
})

export type DayStaffShiftFormValues = z.infer<typeof dayStaffShiftFormSchema>
