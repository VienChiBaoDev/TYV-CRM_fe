import type { MedicineApi } from "../interfaces/medicine.interfaces"
import type { MedicineFormValues } from "../schemas/medicine-form"
import type { Medicine } from "../types/medicine"

export function mapMedicineFromApi(medicine: MedicineApi): Medicine {
  return {
    id: medicine.id,
    name: medicine.name,
    unit: medicine.unit,
    unitPrice: Number(medicine.unitPrice),
    category: medicine.category ?? undefined,
    scientificName: medicine.scientificName ?? undefined,
    natureFlavor: medicine.natureFlavor ?? undefined,
    meridians: medicine.meridians ?? undefined,
    minDose: medicine.minDose ?? undefined,
    maxDose: medicine.maxDose ?? undefined,
    incompatibilities: medicine.incompatibilities ?? undefined,
    interactions: medicine.interactions ?? undefined,
    cautions: medicine.cautions ?? undefined,
    pregnancyCaution: medicine.pregnancyCaution ?? false,
    preparation: medicine.preparation ?? undefined,
    kind: medicine.kind,
    minStock: medicine.minStock,
  }
}

export function mapFormValuesToApiPayload(values: MedicineFormValues) {
  return {
    name: values.name.trim(),
    unit: values.unit,
    unitPrice: values.unitPrice,
    category: values.category?.trim() || undefined,
    // Gửi "" / null để BE xóa được giá trị cũ khi sửa
    scientificName: values.scientificName?.trim() ?? "",
    natureFlavor: values.natureFlavor?.trim() ?? "",
    meridians: values.meridians?.trim() ?? "",
    minDose: values.minDose ?? null,
    maxDose: values.maxDose ?? null,
    incompatibilities: values.incompatibilities?.trim() ?? "",
    interactions: values.interactions?.trim() ?? "",
    cautions: values.cautions?.trim() ?? "",
    pregnancyCaution: values.pregnancyCaution ?? false,
    preparation: values.preparation?.trim() ?? "",
    kind: values.kind,
    minStock: values.minStock,
  }
}
