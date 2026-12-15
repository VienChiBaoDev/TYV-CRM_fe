export interface UsedDoctorColor {
  color: string
  fullName: string
}

/** Bác sĩ khác đang dùng đúng màu này (so chữ thường), nếu có. */
export function findDoctorUsingColor(
  color: string,
  usedColors: UsedDoctorColor[]
): UsedDoctorColor | undefined {
  const target = color.toLowerCase()
  return usedColors.find((item) => item.color.toLowerCase() === target)
}
