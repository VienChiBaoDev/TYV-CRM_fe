export interface AdminUnit {
  code: number
  name: string
}

/** Bỏ dấu để gõ "ha dong" vẫn tìm ra "Hà Đông". */
export function removeAccents(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
}

export function composeAddress(parts: {
  street: string
  ward: string
  province: AdminUnit | null
}): string {
  return [parts.street.trim(), parts.ward, parts.province?.name]
    .filter(Boolean)
    .join(", ")
}
