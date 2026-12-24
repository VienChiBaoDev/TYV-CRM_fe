import { getHerbUsageMethodLabel } from "@/app/medical-records/constants/herb-usage-method"
import type { Herb } from "@/app/medical-records/interfaces/types"
import {
  getHerbTotalQuantityLabel,
  normalizeDoseCount,
} from "@/app/medical-records/utils/herb-pricing"
import { formatIsoDateToVi } from "@/lib/date-vi"

export interface PrescriptionSlipHerbRow {
  name: string
  lot: string
  totalQuantity: string
  decoctionOrder: string
  note: string
}

export interface PrescriptionSlipData {
  patientName: string
  nationalId: string
  birthDate: string
  gender: "" | "Nam" | "Nữ"
  address: string
  phone: string
  /** Chẩn đoán không lưu trên lần khám — để trống cho viết tay. */
  diagnosis: string
  formula: string
  dosage: string
  product: string
  herbs: PrescriptionSlipHerbRow[]
  doctorName: string
  issueDay: string
  issueMonth: string
  issueYear: string
}

export interface BuildPrescriptionSlipInput {
  patientName: string
  nationalId?: string | null
  birthDate?: string | null
  gender?: "" | "Nam" | "Nữ"
  address?: string | null
  phone?: string | null
  formula?: string | null
  dosage?: string | null
  usageMethod?: string | null
  usageMethodNames?: ReadonlyMap<string, string>
  doseCount?: number
  herbs: Herb[]
  doctorName?: string | null
  visitDate?: string | null
  /** Lô in ra; mặc định số lô bác sĩ chọn. */
  lotLabel?: (herb: Herb, index: number) => string
}
/** Chuyển đổi ngày ISO thành ngày Việt Nam. */
function toViDate(value: string): string {
  const iso = value.match(/^(\d{4}-\d{2}-\d{2})/)
  if (iso) return formatIsoDateToVi(iso[1])
  return value
}
/** Tách ngày thành ngày, tháng, năm. */
function splitIssueDate(
  value: string
): Pick<PrescriptionSlipData, "issueDay" | "issueMonth" | "issueYear"> {
  const vi = toViDate(value.trim())
  const [day, month, year] = vi.split("/")
  if (!day || !month || !year) {
    return { issueDay: "", issueMonth: "", issueYear: "" }
  }
  return { issueDay: day, issueMonth: month, issueYear: year }
}
/** Hiển thị lô theo mẫu "Lô 1, Lô 2, ...". */
function defaultLotLabel(herb: Herb): string {
  if (!herb.lots?.length) return ""
  return herb.lots
    .map((lot) => lot.lotNumber)
    .filter(Boolean)
    .join(", ")
}

/** Điền phiếu in từ hồ sơ + bài thuốc. Không ghi DB. */
export function buildPrescriptionSlipData(
  input: BuildPrescriptionSlipInput
): PrescriptionSlipData {
  const doseCount = normalizeDoseCount(input.doseCount)
  const formula = input.formula?.trim() ?? ""
  const lotLabel = input.lotLabel ?? defaultLotLabel

  return {
    patientName: input.patientName.trim(),
    nationalId: input.nationalId?.trim() ?? "",
    birthDate: input.birthDate?.trim() ? toViDate(input.birthDate.trim()) : "",
    gender: input.gender ?? "",
    address: input.address?.trim() ?? "",
    phone: input.phone?.trim() ?? "",
    diagnosis: "",
    formula: formula ? `${formula} — ${doseCount} thang` : `${doseCount} thang`,
    dosage: input.dosage?.trim() ?? "",
    product: getHerbUsageMethodLabel(
      input.usageMethod ?? undefined,
      input.usageMethodNames
    ),
    herbs: input.herbs.map((herb, index) => ({
      name: herb.name,
      lot: lotLabel(herb, index),
      totalQuantity: getHerbTotalQuantityLabel(herb, doseCount),
      decoctionOrder: herb.decoctionOrder ?? "",
      note: herb.decoctionPrep?.trim() ?? "",
    })),
    doctorName: input.doctorName?.trim() ?? "",
    ...splitIssueDate(input.visitDate ?? ""),
  }
}
