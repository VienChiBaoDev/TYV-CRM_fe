import { z } from "zod"

const optionalText = (max: number) =>
  z.string().trim().max(max, `Tối đa ${max} ký tự`).optional()

// Ô trống -> không có liều (không ép thành 0)
const optionalDose = z.preprocess(
  (value) => (value === "" || value == null ? undefined : value),
  z.coerce
    .number({ error: "Liều phải là số" })
    .min(0, "Liều không được âm")
    .optional()
)

export const medicineFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tên thuốc")
      .max(200, "Tên tối đa 200 ký tự"),
    unit: z.string().min(1, "Vui lòng chọn đơn vị"),
    unitPrice: z.coerce.number().min(0, "Giá không được âm"),
    category: z
      .string()
      .trim()
      .max(100, "Loại thuốc tối đa 100 ký tự")
      .optional(),
    scientificName: optionalText(200),
    natureFlavor: optionalText(500),
    meridians: optionalText(500),
    minDose: optionalDose,
    maxDose: optionalDose,
    incompatibilities: optionalText(1000),
    interactions: optionalText(2000),
    cautions: optionalText(2000),
    pregnancyCaution: z.boolean().optional(),
    preparation: optionalText(2000),
    kind: z.enum(["HERB", "MATERIAL", "PRODUCT", "SUPPLY"]),
    minStock: z.coerce
      .number({ error: "Tồn tối thiểu phải là số" })
      .min(0, "Tồn tối thiểu không được âm"),
  })
  .refine(
    (values) =>
      values.minDose == null ||
      values.maxDose == null ||
      values.minDose <= values.maxDose,
    { message: "Liều max phải lớn hơn hoặc bằng liều min", path: ["maxDose"] }
  )

export type MedicineFormInput = z.input<typeof medicineFormSchema>
export type MedicineFormValues = z.output<typeof medicineFormSchema>

export const medicineFormDefaultValues: MedicineFormInput = {
  name: "",
  unit: "g",
  unitPrice: 0,
  category: "",
  scientificName: "",
  natureFlavor: "",
  meridians: "",
  minDose: "",
  maxDose: "",
  incompatibilities: "",
  interactions: "",
  cautions: "",
  pregnancyCaution: false,
  preparation: "",
  kind: "HERB",
  minStock: 0,
}
