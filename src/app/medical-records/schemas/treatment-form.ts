import { z } from "zod"

const consumableLineSchema = z.object({
  consumableId: z.string(),
  quantity: z.number(),
})

export const treatmentFormSchema = z.object({
  doctorId: z.string().min(1, "Vui lòng chọn bác sĩ"),
  ptKtvId: z.string().min(1, "Vui lòng chọn PT/KTV"),
  professionalSupport: z.string().min(1, "Vui lòng chọn hỗ trợ chuyên môn"),
  nextTreatmentDate: z.string().optional(),
  nextContent: z.string().optional(),
  note: z.string().optional(),
  checklist: z.array(z.string()),
  reactions: z
    .array(z.string())
    .min(1, "Chọn phản ứng (không có thì chọn Không)"),
  painScore: z
    .number()
    .min(0)
    .max(10)
    .nullable()
    .refine((value) => value !== null, "Vui lòng chấm điểm đau"),
  rangeOfMotion: z.string().trim().min(1, "Vui lòng nhập tầm vận động"),
  treatmentContent: z.string().min(1, "Vui lòng nhập nội dung điều trị"),
  currentSession: z.number().min(1),
  consumables: z.array(consumableLineSchema),
})

export type TreatmentFormInput = z.input<typeof treatmentFormSchema>
export type TreatmentFormValues = z.output<typeof treatmentFormSchema>

export const treatmentFormDefaultValues: TreatmentFormInput = {
  doctorId: "",
  ptKtvId: "",
  professionalSupport: "",
  nextTreatmentDate: "",
  nextContent: "",
  note: "",
  checklist: [],
  reactions: [],
  painScore: null,
  rangeOfMotion: "",
  treatmentContent: "",
  currentSession: 1,
  consumables: [],
}
