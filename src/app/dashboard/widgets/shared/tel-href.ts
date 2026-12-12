/** Đường dẫn `tel:` của số điện thoại (chỉ giữ chữ số và dấu "+"); không có chữ số nào thì `null`. */
export function telHref(phone: string): string | null {
  const number = phone.replace(/[^\d+]/g, "")
  return number ? `tel:${number}` : null
}
