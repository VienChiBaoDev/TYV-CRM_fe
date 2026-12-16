import type { Herb } from "@/app/medical-records/interfaces/types"
import type { Medicine } from "@/app/medicines/types/medicine"

const PREGNANT_STATUSES = ["Đang mang thai", "Nghi ngờ có thai"]

export function isPregnantStatus(status: string | null | undefined): boolean {
  return !!status && PREGNANT_STATUSES.includes(status)
}

function normalizeName(name: string): string {
  return name.normalize("NFC").trim().toLowerCase()
}

function splitNames(text: string | undefined): string[] {
  return (text ?? "").split(/[,;\n]/).map(normalizeName).filter(Boolean)
}

// "Phụ tử chế" vẫn khớp khi danh mục ghi tương kỵ "Phụ tử"
function matchesListedName(herbName: string, listed: string[]): boolean {
  return listed.some((name) => herbName.startsWith(name))
}

function toGrams(quantity?: number, unit?: string): number | null {
  if (quantity == null) return null
  if (unit === "g") return quantity
  if (unit === "kg") return quantity * 1000
  // shortcut: chỉ so liều khi vị tính theo g/kg; vị tính theo túi/viên… không kiểm tra liều
  return null
}

// Ghi chú chữ tự do trong danh mục: máy không tự đối chiếu được nên hiện cho bác sĩ tự đánh giá
export function getMedicineNote(medicine: Medicine | undefined): string {
  if (!medicine) return ""
  return [
    medicine.cautions && `Thận trọng: ${medicine.cautions}`,
    medicine.interactions && `Tương tác: ${medicine.interactions}`,
  ]
    .filter(Boolean)
    .join(" · ")
}

/** Cảnh báo của từng vị trong một bài thuốc (cùng thứ tự với herbs). */
export function getHerbWarnings(
  herbs: Herb[],
  medicineById: Map<string, Medicine>,
  isPregnant: boolean
): string[][] {
  const names = herbs.map((herb) => normalizeName(herb.name))
  const medicines = herbs.map((herb) =>
    herb.medicineId ? medicineById.get(herb.medicineId) : undefined
  )
  const incompatibleLists = medicines.map((medicine) =>
    splitNames(medicine?.incompatibilities)
  )

  return herbs.map((herb, index) => {
    const warnings: string[] = []
    const medicine = medicines[index]

    if (medicine) {
      const grams = toGrams(herb.quantity, herb.unit)
      if (grams != null && medicine.maxDose != null && grams > medicine.maxDose) {
        warnings.push(`Quá liều max ${medicine.maxDose}g`)
      }
      if (grams != null && medicine.minDose != null && grams < medicine.minDose) {
        warnings.push(`Dưới liều min ${medicine.minDose}g`)
      }
      if (isPregnant && medicine.pregnancyCaution) {
        warnings.push("Thận trọng PNCT")
      }
    }

    // Tương kỵ hai chiều: vị này ghi kỵ vị kia, hoặc vị kia ghi kỵ vị này
    const conflicts = herbs
      .filter(
        (_, other) =>
          other !== index &&
          (matchesListedName(names[other], incompatibleLists[index]) ||
            matchesListedName(names[index], incompatibleLists[other]))
      )
      .map((other) => other.name)
    if (conflicts.length > 0) {
      warnings.push(`Tương kỵ với ${[...new Set(conflicts)].join(", ")}`)
    }

    return warnings
  })
}
