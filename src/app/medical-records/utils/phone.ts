/** min/max: số chữ số được nhập (nước ngoài không tính số 0 đầu và mã vùng quốc gia). */
export const PHONE_COUNTRIES = [
  { code: "VN", flag: "🇻🇳", name: "Việt Nam", dial: "84", min: 10, max: 10 },
  { code: "US", flag: "🇺🇸", name: "Hoa Kỳ", dial: "1", min: 10, max: 10 },
  { code: "CN", flag: "🇨🇳", name: "Trung Quốc", dial: "86", min: 11, max: 11 },
  { code: "JP", flag: "🇯🇵", name: "Nhật Bản", dial: "81", min: 9, max: 10 },
  { code: "KR", flag: "🇰🇷", name: "Hàn Quốc", dial: "82", min: 8, max: 10 },
  { code: "TW", flag: "🇹🇼", name: "Đài Loan", dial: "886", min: 9, max: 9 },
  { code: "TH", flag: "🇹🇭", name: "Thái Lan", dial: "66", min: 8, max: 9 },
  { code: "LA", flag: "🇱🇦", name: "Lào", dial: "856", min: 8, max: 10 },
  { code: "KH", flag: "🇰🇭", name: "Campuchia", dial: "855", min: 8, max: 9 },
  { code: "SG", flag: "🇸🇬", name: "Singapore", dial: "65", min: 8, max: 8 },
  { code: "MY", flag: "🇲🇾", name: "Malaysia", dial: "60", min: 8, max: 10 },
  { code: "AU", flag: "🇦🇺", name: "Úc", dial: "61", min: 9, max: 9 },
  { code: "GB", flag: "🇬🇧", name: "Anh", dial: "44", min: 9, max: 10 },
  { code: "FR", flag: "🇫🇷", name: "Pháp", dial: "33", min: 9, max: 9 },
  { code: "DE", flag: "🇩🇪", name: "Đức", dial: "49", min: 7, max: 11 },
] as const

export type PhoneCountryCode = (typeof PHONE_COUNTRIES)[number]["code"]

export function phoneCountry(code: PhoneCountryCode) {
  return PHONE_COUNTRIES.find((c) => c.code === code) ?? PHONE_COUNTRIES[0]
}

/** Chỉ giữ chữ số, bỏ mã quốc gia nếu dán cả "+84...", rồi cắt theo độ dài tối đa. */
export function sanitizePhone(input: string, code: PhoneCountryCode): string {
  const { dial, max } = phoneCountry(code)
  const text = input.trim()
  let digits = text.replace(/\D/g, "")
  if (text.startsWith("+") && digits.startsWith(dial)) {
    digits = digits.slice(dial.length)
    if (code === "VN" && digits && !digits.startsWith("0"))
      digits = `0${digits}`
  }
  if (code !== "VN") digits = digits.replace(/^0+/, "")
  return digits.slice(0, max)
}

/** Trả về thông báo lỗi, hoặc null nếu số hợp lệ. */
export function validatePhone(
  phone: string,
  code: PhoneCountryCode
): string | null {
  if (!phone) return "Vui lòng nhập số điện thoại"
  const { name, min, max } = phoneCountry(code)
  if (code === "VN") {
    return /^0\d{9}$/.test(phone)
      ? null
      : "Số điện thoại Việt Nam gồm 10 chữ số, bắt đầu bằng 0"
  }
  if (phone.length >= min && phone.length <= max) return null
  const length = min === max ? `${min}` : `${min}–${max}`
  return `Số điện thoại ${name} gồm ${length} chữ số`
}

/** Số Việt Nam lưu dạng 0xxxxxxxxx, số nước ngoài lưu kèm mã: +1xxxxxxxxxx. */
export function toStoredPhone(phone: string, code: PhoneCountryCode): string {
  return code === "VN" || !phone ? phone : `+${phoneCountry(code).dial}${phone}`
}
