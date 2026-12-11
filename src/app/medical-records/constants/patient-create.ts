import type { Gender } from "@/app/medical-records/services/patient-api"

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
