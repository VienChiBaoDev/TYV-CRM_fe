import { medicineFormDefaultValues } from "../schemas/medicine-form"
import type { MedicineFormInput } from "../schemas/medicine-form"
import type { Medicine } from "../types/medicine"

export function mapMedicineToFormValues(medicine: Medicine): MedicineFormInput {
  return {
    name: medicine.name,
    unit: medicine.unit,
    unitPrice: medicine.unitPrice,
    category: medicine.category ?? "",
    scientificName: medicine.scientificName ?? "",
    natureFlavor: medicine.natureFlavor ?? "",
    meridians: medicine.meridians ?? "",
    minDose: medicine.minDose ?? "",
    maxDose: medicine.maxDose ?? "",
    incompatibilities: medicine.incompatibilities ?? "",
    interactions: medicine.interactions ?? "",
    cautions: medicine.cautions ?? "",
    pregnancyCaution: medicine.pregnancyCaution ?? false,
    preparation: medicine.preparation ?? "",
    kind: medicine.kind,
    minStock: medicine.minStock,
  }
}

export function buildDefaultMedicineFormValues(): MedicineFormInput {
  return { ...medicineFormDefaultValues }
}
