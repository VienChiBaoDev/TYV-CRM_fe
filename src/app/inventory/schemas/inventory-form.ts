import { z } from "zod"

import type { Medicine } from "@/app/medicines/types/medicine"

const optionalText = (max: number) =>
  z.string().trim().max(max, `Tối đa ${max} ký tự`)

// Ô trống -> báo lỗi thay vì bị ép thành 0
const requiredNumber = (message: string) =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce.number({ error: message })
  )

export const stockInFormSchema = z
  .object({
    receivedAt: z.string().min(1, "Vui lòng chọn ngày nhập"),
    medicine: z
      .custom<Medicine | null>()
      .refine((value) => value != null, "Vui lòng chọn tên"),
    quantity: requiredNumber("Vui lòng nhập số lượng").pipe(
      z.number().positive("Số lượng phải lớn hơn 0")
    ),
    lotNumber: optionalText(100).min(1, "Vui lòng nhập số lô"),
    manufacturedAt: z.string().min(1, "Vui lòng chọn NSX"),
    expiresAt: z.string().min(1, "Vui lòng chọn HSD"),
    supplier: optionalText(200),
    origin: optionalText(200),
    invoiceNumber: optionalText(100),
    inspection: z.enum(["PASSED", "FAILED"], {
      error: "Vui lòng chọn kết quả kiểm nghiệm",
    }),
    performedById: z.string().min(1, "Vui lòng chọn người thực hiện"),
  })
  .refine((values) => values.expiresAt >= values.manufacturedAt, {
    message: "HSD không được trước NSX",
    path: ["expiresAt"],
  })

export type StockInFormInput = z.input<typeof stockInFormSchema>
export type StockInFormValues = z.output<typeof stockInFormSchema>

export const climateFormSchema = z.object({
  temperature: requiredNumber("Vui lòng nhập nhiệt độ").pipe(
    z
      .number()
      .min(-50, "Nhiệt độ không hợp lệ")
      .max(100, "Nhiệt độ không hợp lệ")
  ),
  humidity: requiredNumber("Vui lòng nhập độ ẩm").pipe(
    z.number().min(0, "Độ ẩm từ 0 đến 100%").max(100, "Độ ẩm từ 0 đến 100%")
  ),
  measuredById: z.string().min(1, "Vui lòng chọn người đo"),
})

export type ClimateFormInput = z.input<typeof climateFormSchema>
export type ClimateFormValues = z.output<typeof climateFormSchema>

export const stocktakeFormSchema = z.object({
  lotId: z.string().min(1, "Vui lòng chọn lô"),
  actual: requiredNumber("Vui lòng nhập tồn thực tế").pipe(
    z.number().min(0, "Tồn thực tế không được âm")
  ),
  reason: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập lý do")
    .max(500, "Tối đa 500 ký tự"),
  performedById: z.string().min(1, "Vui lòng chọn người kiểm kê"),
})

export type StocktakeFormInput = z.input<typeof stocktakeFormSchema>
export type StocktakeFormValues = z.output<typeof stocktakeFormSchema>
