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
