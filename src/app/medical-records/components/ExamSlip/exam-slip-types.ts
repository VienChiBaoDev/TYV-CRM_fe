import { getHerbUsageMethodLabel } from "@/app/medical-records/constants/herb-usage-method"
import { formatIsoDateToVi } from "@/app/medical-records/constants/visit-form"
import type { Patient, Visit } from "@/app/medical-records/interfaces/types"

/** Nội dung phiếu khám bệnh trên form; lưu nguyên dạng này theo từng lần khám. */
export interface ExamSlipData {
  // Đầu phiếu
  clinicAddress: string
  hotline: string
  website: string
  patientCode: string
  slipNumber: string
  examDate: string
  doctor: string
  // I. Hành chính
  fullName: string
  age: string
  gender: "" | "Nam" | "Nữ"
  phone: string
  address: string
  startDate: string
  visitKind: "" | "first" | "followUp"
  followUpCount: string
  // II. Tóm tắt bệnh án
  history: string
  reason: string
  pulse: string
  bloodPressure: string
  temperature: string
  weight: string
  height: string
  condition: string
  labResults: string
  // III. Chẩn đoán
  modernDiagnosis: string
  diseaseName: string
  syndrome: string
  // IV. Chỉ định
  treatmentPrinciple: string
  testsOrdered: string
  therapy: string
  rxOral: boolean
  rxExternal: boolean
  rxWestern: boolean
  herbs: string
  days: string
  bagsPerDay: string
  prescriptionNote: string
  // V. Lời dặn
  dietAvoid: string
  lifestyle: string
  combinedTreatment: string
  otherAdvice: string
  followUpAfterDays: string
  followUpDate: string
}

function viDate(date: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(date)
    ? formatIsoDateToVi(date.slice(0, 10))
    : date
}

/** Phiếu điền sẵn từ hồ sơ khách và lần khám; ô nào chưa có dữ liệu để trống cho bác sĩ điền. */
export function buildExamSlipDefaults(
  patient: Patient,
  visit: Visit | null
): ExamSlipData {
  const firstVisit = patient.visits[0]
  const isFollowUp = Boolean(visit && visit.visitNumber > 1)
  const prescription = visit?.prescriptions[0]

  const condition = [
    visit?.symptoms,
    visit?.pulseDiagnosis.ta && `Mạch tả: ${visit.pulseDiagnosis.ta}`,
    visit?.pulseDiagnosis.huu && `Mạch hữu: ${visit.pulseDiagnosis.huu}`,
    visit?.pulseDiagnosis.bung && `Bụng: ${visit.pulseDiagnosis.bung}`,
  ]
    .filter(Boolean)
    .join("\n")

  const herbs = (visit?.prescriptions ?? [])
    .flatMap((item) => item.herbs)
    // herb.weight đã kèm đơn vị, ví dụ "1 kg"
    .map((herb) => `${herb.name} ${herb.weight}`.trim())

  const prescriptionNote = [
    prescription?.usageMethod &&
      getHerbUsageMethodLabel(prescription.usageMethod),
    prescription?.dosage,
  ]
    .filter(Boolean)
    .join(", ")

  return {
    clinicAddress: "",
    hotline: "",
    website: "",
    patientCode: patient.patientCode,
    // Mỗi lần khám một phiếu nên số phiếu đi theo số lần khám: 01, 02, 03...
    slipNumber: visit ? String(visit.visitNumber).padStart(2, "0") : "",
    examDate: visit ? viDate(visit.date) : "",
    doctor: visit?.doctor ?? "",
    fullName: patient.name.toLocaleUpperCase("vi"),
    age: patient.age ? String(patient.age) : "",
    gender: patient.gender,
    phone: patient.phone,
    address: patient.address,
    startDate: firstVisit ? viDate(firstVisit.date) : "",
    visitKind: !visit ? "" : isFollowUp ? "followUp" : "first",
    followUpCount: isFollowUp && visit ? String(visit.visitNumber - 1) : "",
    history: "",
    reason: "",
    pulse: visit?.pulse ?? "",
    bloodPressure: visit?.bloodPressure ?? "",
    temperature: "",
    weight: "",
    height: "",
    condition,
    labResults: visit?.labResults ?? "",
    modernDiagnosis: "",
    diseaseName: "",
    syndrome: "",
    treatmentPrinciple: "",
    testsOrdered: "",
    therapy: "",
    rxOral: herbs.length > 0,
    rxExternal: false,
    rxWestern: false,
    herbs: herbs.join(", "),
    days: prescription?.doseCount ? String(prescription.doseCount) : "",
    bagsPerDay: "",
    prescriptionNote,
    dietAvoid: patient.dietRestrictions.join(", "),
    lifestyle: "",
    combinedTreatment: "",
    otherAdvice: "",
    followUpAfterDays: "",
    followUpDate: visit?.followUpPlan?.followUpDate
      ? formatIsoDateToVi(visit.followUpPlan.followUpDate)
      : "",
  }
}

/** Phiếu đã lưu đè lên bản tự điền: ô bác sĩ đã xoá vẫn giữ trống, ô mới thêm sau này vẫn có giá trị. */
export function mergeSavedExamSlip(
  defaults: ExamSlipData,
  saved: Record<string, unknown>
): ExamSlipData {
  const merged = { ...defaults }
  for (const key of Object.keys(defaults) as Array<keyof ExamSlipData>) {
    const value = saved[key]
    if (typeof value === typeof defaults[key]) {
      ;(merged as Record<keyof ExamSlipData, unknown>)[key] = value
    }
  }
  return merged
}
