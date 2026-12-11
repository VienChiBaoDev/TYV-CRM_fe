import type { Gender } from "@/app/medical-records/services/patient-api"
import type { PhoneCountryCode } from "@/app/medical-records/utils/phone"
import type { AdminUnit } from "@/app/medical-records/utils/address"

export interface PatientFormState {
  fullName: string
  /** Ngày sinh dd-mm-yyyy */
  birth: string
  gender: Gender
  occupation: string
  phoneCountry: PhoneCountryCode
  /** Chỉ chữ số, chưa kèm mã quốc gia */
  phone: string
  /** CCCD (12 số) hoặc CMND (9 số), "" = chưa có */
  nationalId: string
  relativePhoneCountry: PhoneCountryCode
  /** Chỉ chữ số, "" = không có */
  relativePhone: string
  relativeRelationship: string
  province: AdminUnit | null
  /** Tên phường/xã */
  ward: string
  /** Số nhà, đường */
  street: string
  source: string
  isElderly: boolean
  needsWheelchair: boolean
  needsPrivacy: boolean
  isVip: boolean
  preferredDrink: string
  /** Độ C, chỉ chữ số */
  roomTemperature: string
  /** "" = không yêu cầu */
  preferredTherapistGender: Gender | ""
  needsNote: string
  serviceName: string
  /** HH:mm, "" = chưa hẹn giờ */
  appointmentTime: string
  /** "" = chưa chọn */
  receptionistId: string
  assignedDoctorIds: string[]
  assignedAssistantIds: string[]
  assignedAdvisorIds: string[]
}

export const emptyPatientForm: PatientFormState = {
  fullName: "",
  birth: "",
  gender: "MALE",
  occupation: "",
  phoneCountry: "VN",
  phone: "",
  nationalId: "",
  relativePhoneCountry: "VN",
  relativePhone: "",
  relativeRelationship: "",
  province: null,
  ward: "",
  street: "",
  source: "Khách Vãng Lai",
  isElderly: false,
  needsWheelchair: false,
  needsPrivacy: false,
  isVip: false,
  preferredDrink: "",
  roomTemperature: "",
  preferredTherapistGender: "",
  needsNote: "",
  serviceName: "",
  appointmentTime: "",
  receptionistId: "",
  assignedDoctorIds: [],
  assignedAssistantIds: [],
  assignedAdvisorIds: [],
}

export type SetPatientField = <K extends keyof PatientFormState>(
  key: K,
  value: PatientFormState[K]
) => void

/** CCCD không bắt buộc, nhưng đã nhập thì phải đủ 12 số (hoặc 9 số với CMND cũ). */
export function validateNationalId(value: string): string | null {
  if (!value) return null
  return /^(\d{9}|\d{12})$/.test(value)
    ? null
    : "CCCD phải gồm 12 số (hoặc CMND 9 số)"
}

/** Chỉ bác sĩ là bắt buộc, trợ lý được để trống. */
export function validatePatientAssignments(
  assignedDoctorIds: string[]
): string | null {
  if (assignedDoctorIds.length === 0) {
    return "Vui lòng chọn ít nhất một bác sĩ phụ trách"
  }
  return null
}
