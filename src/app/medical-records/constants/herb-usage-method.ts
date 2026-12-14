/**
 * Mã cách dùng lưu trong đơn thuốc. Danh sách và tên hiển thị do cơ sở quản lý ở
 * Cài đặt → Chi phí xử lý thuốc (API /processing-fees); các hằng số dưới đây chỉ là dự phòng
 * khi danh sách chưa tải xong hoặc mã không còn trong danh sách.
 */
export type HerbUsageMethod = string

/** Cách dùng mặc định (không xóa / tắt được). */
export const DEFAULT_HERB_USAGE_METHOD: HerbUsageMethod = "THANG"

/** Tên của bốn cách dùng có sẵn từ đầu. */
export const LEGACY_HERB_USAGE_METHOD_LABELS: Record<string, string> = {
  THANG: "Thang",
  SAC_SAN: "Sắc sàn",
  CO_CAO: "Cô cao",
  LAN_HOAN: "Lăn hoàn",
}

/** Tên hiển thị: ưu tiên tên từ danh sách của cơ sở, rồi tên có sẵn, cuối cùng là mã. */
export function getHerbUsageMethodLabel(
  method: HerbUsageMethod | undefined,
  names?: ReadonlyMap<string, string>
): string {
  const code = method || DEFAULT_HERB_USAGE_METHOD
  return names?.get(code) ?? LEGACY_HERB_USAGE_METHOD_LABELS[code] ?? code
}

export function isHerbUsageMethod(value: string): value is HerbUsageMethod {
  return value.length > 0
}
