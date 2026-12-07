import type { Gender } from "@/app/medical-records/services/patient-api"
import type { AdminUnit } from "./address"
import type { PhoneCountryCode } from "./phone"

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
}

export type SetPatientField = <K extends keyof PatientFormState>(
  key: K,
  value: PatientFormState[K]
) => void

export const SOURCE_OPTIONS = [
  "Khách Vãng Lai",
  "BN Giới Thiệu",
  "Facebook",
  "Zalo",
]

export const OCCUPATION_OPTIONS = [
  "Tự do",
  "Kinh doanh",
  "Công ty",
  "Chủ doanh nghiệp",
  "Khác",
]

export const RELATIONSHIP_OPTIONS = [
  "Vợ/Chồng",
  "Bố/Mẹ",
  "Con",
  "Anh/Chị/Em",
  "Bạn bè",
  "Khác",
]

export const SERVICE_OPTIONS = [
  "Khám & tư vấn YHCT",
  "Châm cứu",
  "Xoa bóp bấm huyệt",
  "Tái khám",
  "Khám theo gói",
]

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: "Nam",
  FEMALE: "Nữ",
}

export const SPECIAL_NEEDS = [
  { key: "isElderly", icon: "🧓", label: "Cao tuổi" },
  { key: "needsWheelchair", icon: "♿", label: "Cần xe lăn" },
  { key: "needsPrivacy", icon: "🔒", label: "Cần kín đáo" },
  { key: "isVip", icon: "⭐", label: "VIP" },
] as const

/**
 * Mặt nạ ô ngày sinh: chỉ giữ số và tự chèn gạch thành dd-mm-yyyy.
 * Gõ "5/8/1965" cũng được, ngày và tháng một chữ số được thêm số 0.
 */
export function formatBirthInput(input: string): string {
  const padded = input.replace(/(^|\D)(\d)(?=[-/.])/g, "$10$2")
  const digits = padded.replace(/\D/g, "").slice(0, 8)
  const text = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    .filter(Boolean)
    .join("-")
  const wantsDash =
    /[-/.]$/.test(input) && (digits.length === 2 || digits.length === 4)
  return wantsDash ? `${text}-` : text
}

/**
 * Giá trị mới của ô ngày sinh sau khi gõ. Chữ số làm ngày > 31 hoặc tháng > 12
 * (hay bằng 00) bị bỏ qua. Xoá thì luôn được.
 */
export function nextBirthInput(previous: string, input: string): string {
  const next = formatBirthInput(input)
  const digitCount = (text: string) => text.replace(/\D/g, "").length
  if (digitCount(next) <= digitCount(previous)) return next

  const [day, month] = next.split("-")
  const outOfRange = (part: string | undefined, max: number) =>
    part?.length === 2 && (Number(part) < 1 || Number(part) > max)
  return outOfRange(day, 31) || outOfRange(month, 12) ? previous : next
}

/** Đổi dd-mm-yyyy (hoặc dd/mm/yyyy) sang ISO yyyy-mm-dd, null nếu không hợp lệ. */
export function parseBirth(input: string): string | null {
  const match = input.trim().match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
  if (!match) return null

  const [day, month, year] = match.slice(1).map(Number)
  const date = new Date(year, month - 1, day)
  if (year < 1900 || date > new Date()) return null
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return null

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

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
