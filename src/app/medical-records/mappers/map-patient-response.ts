import type { HerbDecoctionOrder } from "@/app/medical-records/constants/herb-decoction"
import {
  DEFAULT_HERB_USAGE_METHOD,
  isHerbUsageMethod,
} from "@/app/medical-records/constants/herb-usage-method"
import type {
  Herb,
  Patient,
  TreatmentStatus,
  Visit,
  VisitFollowUpPlan,
  VisitIndicationStatus,
} from "@/app/medical-records/interfaces/types"
import { formatIsoDateToVi } from "@/app/medical-records/constants/visit-form"

export interface PatientDetailApiResponse {
  readonly id: string
  readonly patientCode: string
  readonly fullName: string
  readonly gender: "MALE" | "FEMALE"
  readonly birthDate: string | null
  readonly age: number | null
  readonly occupation: string | null
  readonly phone: string
  readonly address: string | null
  readonly nationalId?: string | null
  readonly avatarInitials: string | null
  readonly clinicId: string
  readonly tags: string[]
  readonly dietRestrictions: string[]
  readonly isElderly: boolean
  readonly needsWheelchair: boolean
  readonly needsPrivacy: boolean
  readonly isVip: boolean
  readonly preferredDrink: string | null
  readonly roomTemperature: string | null
  readonly preferredTherapistGender: "MALE" | "FEMALE" | null
  readonly needsNote: string | null
  readonly relativePhone: string | null
  readonly relativeRelationship: string | null
  readonly receptionist: { id: string; fullName: string } | null
  readonly nextFollowUpDate: string | null
  readonly customerStatus:
    | "LEAD"
    | "EXAMINING"
    | "IN_TREATMENT"
    | "COMPLETED"
    | "INACTIVE"
  readonly visitsCount: number
  readonly treatmentDays: number
  readonly assignedDoctors: ReadonlyArray<{ id: string; fullName: string }>
  readonly assignedAssistants: ReadonlyArray<{ id: string; fullName: string }>
  /** Response cũ chưa có field này */
  readonly assignedAdvisors?: ReadonlyArray<{ id: string; fullName: string }>
  readonly visits: MedicalVisitApiResponse[]
}

export interface VisitIndicationApiResponse {
  readonly id: string
  readonly catalogServiceId: string
  readonly serviceCode: string
  readonly serviceName: string
  readonly acupoints: string | null
  readonly minutes: number | null
  readonly sessionCount: number
  readonly note: string | null
  readonly status: VisitIndicationStatus
  readonly declineReason: string | null
  readonly decidedAt: string | null
}

export interface MedicalVisitApiResponse {
  readonly id: string
  readonly patientId: string
  readonly visitNumber: number
  readonly title: string
  readonly visitDate: string
  readonly doctorName: string
  readonly mode: "ONLINE" | "IN_PERSON"
  readonly location: string
  readonly bloodPressure: string | null
  readonly pulse: string | null
  readonly symptoms: string | null
  readonly pulseDiagnosis: {
    readonly ta: string | null
    readonly huu: string | null
    readonly bung: string | null
  }
  readonly labResults: string | null
  readonly status:
    | "INITIAL_EXAM"
    | "FOLLOW_UP"
    | "ONLINE"
    | "NEED_ADJUSTMENT"
    | "PLANNED"
  readonly prescriptions: ReadonlyArray<{
    readonly id: string
    readonly formula: string | null
    readonly dosage: string | null
    readonly doseCount: number | null
    readonly usageMethod: string | null
    readonly preparationFee: number | null
    readonly sortOrder: number
    readonly herbs: ReadonlyArray<{
      readonly id: string
      readonly name: string
      readonly weight: string
      readonly sortOrder: number
      readonly medicineId: string | null
      readonly unit: string | null
      readonly quantity: number | null
      readonly unitPrice: number | null
      readonly lineTotal: number | null
      readonly decoctionOrder: HerbDecoctionOrder | null
      readonly decoctionPrep: string | null
      readonly lots?: ReadonlyArray<{
        readonly lotId: string
        readonly lotNumber: string
        readonly remainingQuantity: number
        readonly expiresAt: string | null
        readonly unit: string
      }>
    }>
  }>
  readonly clinicalImages: ReadonlyArray<{
    readonly id: string
    readonly imageUrl: string
    readonly category: "DIAGNOSIS" | "LAB_RESULT" | "OTHER"
    readonly sortOrder: number
  }>
  readonly indications?: ReadonlyArray<VisitIndicationApiResponse>
  readonly followUpPlan: {
    readonly id: string
    readonly followUpDate: string
    readonly assessmentDate: string
    readonly reminderDaysBefore: number
    readonly physicianInCharge: string
    readonly clinicId: string
    readonly clinicName: string
    readonly scheduleStatus: string
    readonly assessmentResult: string | null
    readonly assessmentNote: string | null
    readonly assessedAt: string | null
  } | null
  readonly createdAt: string
  readonly updatedAt: string
}

const GENDER_LABEL: Record<
  PatientDetailApiResponse["gender"],
  Patient["gender"]
> = {
  MALE: "Nam",
  FEMALE: "Nữ",
}

const VISIT_MODE_LABEL: Record<MedicalVisitApiResponse["mode"], Visit["mode"]> =
  {
    ONLINE: "Online",
    IN_PERSON: "Trực tiếp",
  }

const VISIT_STATUS_LABEL: Record<
  MedicalVisitApiResponse["status"],
  Visit["status"]
> = {
  INITIAL_EXAM: "Khám đầu",
  FOLLOW_UP: "Tái khám",
  ONLINE: "Online",
  NEED_ADJUSTMENT: "Cần TD",
  PLANNED: "Kế hoạch",
}

const CUSTOMER_STATUS_TO_TREATMENT: Record<
  PatientDetailApiResponse["customerStatus"],
  TreatmentStatus
> = {
  LEAD: "Đang điều trị",
  EXAMINING: "Cần theo dõi",
  IN_TREATMENT: "Đang điều trị",
  COMPLETED: "Kết thúc đợt",
  INACTIVE: "Kết thúc đợt",
}

function mapFollowUpPlan(
  plan: NonNullable<MedicalVisitApiResponse["followUpPlan"]>,
  defaultTreatmentStatus: TreatmentStatus
): VisitFollowUpPlan {
  return {
    followUpDate: plan.followUpDate,
    reminderDaysBefore: plan.reminderDaysBefore,
    treatmentStatus: defaultTreatmentStatus,
  }
}

function mapHerb(
  herb: MedicalVisitApiResponse["prescriptions"][number]["herbs"][number]
): Herb {
  return {
    name: herb.name,
    weight: herb.weight,
    medicineId: herb.medicineId ?? undefined,
    unit: herb.unit ?? undefined,
    quantity: herb.quantity ?? undefined,
    unitPrice: herb.unitPrice ?? undefined,
    lineTotal: herb.lineTotal ?? undefined,
    decoctionOrder: herb.decoctionOrder ?? undefined,
    decoctionPrep: herb.decoctionPrep ?? undefined,
    lots: herb.lots?.length ? [...herb.lots] : undefined,
  }
}

function mapVisit(
  visit: MedicalVisitApiResponse,
  defaultTreatmentStatus: TreatmentStatus
): Visit {
  return {
    id: visit.id,
    visitNumber: visit.visitNumber,
    title: visit.title,
    date: formatIsoDateToVi(visit.visitDate),
    doctor: visit.doctorName,
    mode: VISIT_MODE_LABEL[visit.mode],
    location: visit.location,
    bloodPressure: visit.bloodPressure ?? "",
    pulse: visit.pulse ?? "",
    symptoms: visit.symptoms ?? "",
    pulseDiagnosis: {
      ta: visit.pulseDiagnosis.ta ?? "",
      huu: visit.pulseDiagnosis.huu ?? "",
      bung: visit.pulseDiagnosis.bung ?? "",
    },
    prescriptions: (visit.prescriptions ?? []).map((rx) => ({
      formula: rx.formula ?? "",
      dosage: rx.dosage ?? "",
      doseCount: rx.doseCount != null && rx.doseCount >= 1 ? rx.doseCount : 1,
      usageMethod:
        rx.usageMethod && isHerbUsageMethod(rx.usageMethod)
          ? rx.usageMethod
          : DEFAULT_HERB_USAGE_METHOD,
      preparationFee:
        rx.preparationFee != null && rx.preparationFee >= 0
          ? rx.preparationFee
          : 0,
      herbs: rx.herbs.map(mapHerb),
    })),
    clinicalImages: visit.clinicalImages.map((image) => ({
      id: image.id,
      imageUrl: image.imageUrl,
      category: image.category,
      sortOrder: image.sortOrder,
    })),
    indications: (visit.indications ?? []).map((item) => ({
      id: item.id,
      catalogServiceId: item.catalogServiceId,
      serviceName: item.serviceName,
      acupoints: item.acupoints ?? "",
      minutes: item.minutes ?? undefined,
      sessionCount: item.sessionCount,
      note: item.note ?? "",
      status: item.status,
      declineReason: item.declineReason,
    })),
    labResults: visit.labResults ?? "",
    status: VISIT_STATUS_LABEL[visit.status],
    followUpPlan: visit.followUpPlan
      ? mapFollowUpPlan(visit.followUpPlan, defaultTreatmentStatus)
      : undefined,
  }
}

function mapSpecialNeeds(response: PatientDetailApiResponse): string[] {
  return [
    response.receptionist && `Lễ tân: ${response.receptionist.fullName}`,
    response.isElderly && "🧓 Cao tuổi",
    response.needsWheelchair && "♿ Cần xe lăn",
    response.needsPrivacy && "🔒 Cần kín đáo",
    response.isVip && "⭐ VIP",
    response.preferredDrink && `Đồ uống: ${response.preferredDrink}`,
    response.roomTemperature && `Nhiệt độ phòng: ${response.roomTemperature}`,
    response.preferredTherapistGender &&
      `KTV: ${GENDER_LABEL[response.preferredTherapistGender]}`,
    response.needsNote && `Ghi chú: ${response.needsNote}`,
    (response.relativePhone || response.relativeRelationship) &&
      `Người thân: ${[response.relativeRelationship, response.relativePhone]
        .filter(Boolean)
        .join(" - ")}`,
  ].filter((item): item is string => Boolean(item))
}

export function mapPatientDetailToPatient(
  response: PatientDetailApiResponse
): Patient {
  const treatmentStatus =
    CUSTOMER_STATUS_TO_TREATMENT[response.customerStatus] ?? "Đang điều trị"

  return {
    id: response.id,
    patientCode: response.patientCode,
    name: response.fullName,
    gender: GENDER_LABEL[response.gender],
    age: response.age ?? 0,
    job: response.occupation ?? "",
    phone: response.phone,
    address: response.address ?? "",
    nationalId: response.nationalId ?? "",
    birthDate: response.birthDate ?? undefined,
    tags: [...response.tags],
    dietRestrictions: [...response.dietRestrictions],
    specialNeeds: mapSpecialNeeds(response),
    metricVisitsCount: response.visitsCount,
    metricTreatmentDays: response.treatmentDays,
    metricNextExamination: response.nextFollowUpDate
      ? formatIsoDateToVi(response.nextFollowUpDate)
      : "—",
    avatarInitials:
      response.avatarInitials ??
      response.fullName
        .split(" ")
        .filter(Boolean)
        .slice(-2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join(""),
    assignedDoctors: response.assignedDoctors.map((s) => ({
      id: s.id,
      fullName: s.fullName,
    })),
    assignedAssistants: response.assignedAssistants.map((s) => ({
      id: s.id,
      fullName: s.fullName,
    })),
    assignedAdvisors: (response.assignedAdvisors ?? []).map((s) => ({
      id: s.id,
      fullName: s.fullName,
    })),
    visits: response.visits.map((visit) => mapVisit(visit, treatmentStatus)),
  }
}
