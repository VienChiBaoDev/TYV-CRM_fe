import { z } from "zod"

export const PATIENT_SERVICE_MODE = {
  SERVICE: "service",
  COMBO: "combo",
} as const

export type PatientServiceMode =
  (typeof PATIENT_SERVICE_MODE)[keyof typeof PATIENT_SERVICE_MODE]

export const patientServiceFormSchema = z
  .object({
    consultantId: z.string().min(1, "Vui lòng chọn người tư vấn"),
    telesaleId: z.string(),
    treatingDoctorIds: z.array(z.string()),
    serviceMode: z.enum([
      PATIENT_SERVICE_MODE.SERVICE,
      PATIENT_SERVICE_MODE.COMBO,
    ]),
    groupId: z.string(),
    serviceId: z.string(),
    comboId: z.string(),
    /** Số buổi từng dịch vụ trong combo, sửa riêng cho khách này */
    comboItems: z.array(
      z.object({
        catalogServiceId: z.string(),
        quantity: z.coerce
          .number()
          .int("Số buổi phải là số nguyên")
          .min(1, "Số buổi tối thiểu là 1"),
      })
    ),
    unitPrice: z.coerce.number().min(0, "Đơn giá không được âm"),
    vatPercent: z.coerce.number().min(0, "VAT không được âm"),
    vatAmount: z.coerce.number().min(0),
    unitPriceAfterVat: z.coerce.number().min(0, "Giá sau VAT không được âm"),
    quantity: z.coerce
      .number()
      .int("Số buổi phải là số nguyên")
      .min(1, "Số buổi tối thiểu là 1"),
    discount: z.coerce.number().min(0, "Chiết khấu không được âm"),
    treatmentCount: z.coerce.number().int().min(0),
    expiryDate: z.string(),
    note: z.string(),
  })
  .superRefine((values, ctx) => {
    const required = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message })
    if (values.serviceMode === PATIENT_SERVICE_MODE.COMBO) {
      if (!values.comboId) required("comboId", "Vui lòng chọn combo")
      return
    }
    if (!values.groupId) required("groupId", "Vui lòng chọn nhóm dịch vụ")
    if (!values.serviceId) required("serviceId", "Vui lòng chọn dịch vụ")
  })

export type PatientServiceFormInput = z.input<typeof patientServiceFormSchema>
export type PatientServiceFormValues = z.output<typeof patientServiceFormSchema>

export const patientServiceFormDefaultValues: PatientServiceFormInput = {
  consultantId: "",
  telesaleId: "",
  treatingDoctorIds: [],
  serviceMode: PATIENT_SERVICE_MODE.SERVICE,
  groupId: "",
  serviceId: "",
  comboId: "",
  comboItems: [],
  unitPrice: 0,
  vatPercent: 0,
  vatAmount: 0,
  unitPriceAfterVat: 0,
  quantity: 1,
  discount: 0,
  treatmentCount: 0,
  expiryDate: "",
  note: "",
}
