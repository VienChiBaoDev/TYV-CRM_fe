import type { HerbDecoctionOrder } from "@/app/medical-records/constants/herb-decoction"
import type { HerbUsageMethod } from "@/app/medical-records/constants/herb-usage-method"

/** Lô bác sĩ chọn khi kê. Tối đa 2: lô chính và lô nối khi lô chính không đủ. */
export interface HerbLot {
  lotId: string
  lotNumber: string
  remainingQuantity: number
  expiresAt: string | null
  unit: string
  locationName?: string
}

export interface Herb {
  name: string
  weight: string
  medicineId?: string
  unit?: string
  quantity?: number
  unitPrice?: number
  lineTotal?: number
  decoctionOrder?: HerbDecoctionOrder
  /** Ghi chú vị thuốc — lưu DB cột `decoction_prep` */
  decoctionPrep?: string
  lots?: HerbLot[]
}

export type ClinicalImageCategory =
  import("@/app/medical-records/constants/clinical-image").ClinicalImageCategory

export interface ClinicalImage {
  id: string
  imageUrl: string
  category: ClinicalImageCategory
  sortOrder: number
}

export type TreatmentStatus = "Đang điều trị" | "Cần theo dõi" | "Kết thúc đợt"

export interface VisitFollowUpPlan {
  /** ISO date (yyyy-MM-dd) — maps to PatientFollowUp.followUpDate */
  followUpDate: string
  /** Days before follow-up to assess — BE derives assessmentDate */
  reminderDaysBefore: number
  /** Maps to Patient.customer_status when persisting */
  treatmentStatus: TreatmentStatus
}

export interface VisitPrescription {
  formula: string
  dosage: string
  /** Số thang — tổng thanh toán = tổng thành tiền 1 thang × doseCount + phí */
  doseCount?: number
  usageMethod?: HerbUsageMethod
  preparationFee?: number
  herbs: Herb[]
}

export type VisitIndicationStatus = "PENDING" | "ACCEPTED" | "DECLINED"

/** Chỉ định trị liệu bác sĩ ghi trong lần khám, cố vấn chốt / không chốt */
export interface VisitIndication {
  /** Có id = đã lưu; dòng mới thêm trên form chưa có */
  id?: string
  catalogServiceId: string
  serviceName?: string
  acupoints: string
  minutes?: number
  sessionCount: number
  note: string
  /** Không có = dòng mới (coi như chờ chốt) */
  status?: VisitIndicationStatus
  declineReason?: string | null
}

export interface Visit {
  id: string
  visitNumber: number
  title: string // e.g., "Khám đầu tiên", "Tái khám lần 1"
  date: string // "DD/MM/YYYY" or "DD/MM"
  doctor: string
  mode: "Online" | "Trực tiếp"
  location: string
  bloodPressure: string // e.g. "125/83"
  pulse: string // e.g. "83"
  symptoms: string
  pulseDiagnosis: {
    ta: string // Mạch tả
    huu: string // Mạch hữu
    bung: string // Bụng
  }
  prescriptions: VisitPrescription[]
  clinicalImages?: ClinicalImage[]
  indications?: VisitIndication[]
  labResults?: string
  status: "Khám đầu" | "Tái khám" | "Online" | "Cần TD" | "Kế hoạch"
  followUpPlan?: VisitFollowUpPlan
}

export interface Patient {
  id: string
  patientCode: string
  name: string
  gender: "Nam" | "Nữ"
  age: number
  job: string
  phone: string
  address: string
  /** CCCD/CMND, rỗng nếu chưa có */
  nationalId?: string
  /** ISO yyyy-MM-dd, chưa có thì không in ngày sinh */
  birthDate?: string
  tags: string[]
  dietRestrictions: string[] // Kiêng
  specialNeeds: string[]
  metricVisitsCount: number
  metricTreatmentDays: number
  metricNextExamination: string
  avatarInitials: string
  assignedDoctors: { id: string; fullName: string }[]
  assignedAssistants: { id: string; fullName: string }[]
  assignedAdvisors: { id: string; fullName: string }[]
  visits: Visit[]
}
