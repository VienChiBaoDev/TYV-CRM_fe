/**
 * Màu dự phòng cho bác sĩ chưa chọn màu (tài khoản tạo trước khi có ô chọn màu):
 * tính từ tên như trước để lịch không đổi màu đột ngột.
 */
const FALLBACK_DOCTOR_COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#8b5cf6",
  "#d946ef",
  "#f43f5e",
] as const

function hashDoctorName(doctorName: string): number {
  let hash = 0
  for (let i = 0; i < doctorName.length; i++) {
    hash = (hash * 31 + doctorName.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}

/** Màu bác sĩ (#rrggbb): màu đã chọn trong Cài đặt, chưa có thì màu dự phòng theo tên. */
export function getDoctorColor(
  doctorName: string,
  color?: string | null
): string {
  if (color) return color
  const index = hashDoctorName(doctorName) % FALLBACK_DOCTOR_COLORS.length
  return FALLBACK_DOCTOR_COLORS[index] ?? FALLBACK_DOCTOR_COLORS[0]
}

/** Rút gọn tên bác sĩ cho ô lịch nhỏ — ưu tiên họ tên đệm viết tắt + tên. */
export function formatDoctorShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "BS"
  if (parts.length === 1) return `BS. ${parts[0]}`
  const givenName = parts[parts.length - 1]
  const initials = parts
    .slice(0, -1)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
  return `BS. ${initials}${givenName}`
}
