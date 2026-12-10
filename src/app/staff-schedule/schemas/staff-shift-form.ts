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

export const bulkStaffShiftFormSchema = z
  .object({
    scope: z.enum(["week", "month"]),
    weekdays: z.array(z.number()).min(1, "Chọn ít nhất một thứ"),
    slots: z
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
      .min(1, "Cần ít nhất một khung giờ"),
    type: z.enum(STAFF_SHIFT_TYPES),
    note: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    // "HH:mm" so sánh chuỗi đúng thứ tự thời gian
    v.slots.forEach((a, i) => {
      const clash = v.slots.some(
        (b, j) => j < i && a.startTime < b.endTime && b.startTime < a.endTime
      )
      if (clash) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Khung giờ bị chồng với khung giờ khác",
          path: ["slots", i, "startTime"],
        })
      }
    })
  })

export type BulkFormValues = z.infer<typeof bulkStaffShiftFormSchema>
