const HEX_COLOR_PATTERN = /^#?([0-9a-f]{6})$/i

/** Chuẩn hoá về "#rrggbb" chữ thường; chuỗi không phải màu hex 6 ký tự thì trả null. */
export function normalizeHexColor(value: string): string | null {
  const match = HEX_COLOR_PATTERN.exec(value.trim())
  return match ? `#${match[1].toLowerCase()}` : null
}
