import { queryOptions } from "@tanstack/react-query"

/**
 * Danh mục hành chính 2 cấp (từ 07/2025), API công khai, không cần key.
 * Dùng fetch thuần để không gửi kèm token đăng nhập ra ngoài.
 */
const API_URL = "https://provinces.open-api.vn/api/v2"

export interface AdminUnit {
  code: number
  name: string
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`)
  if (!response.ok) throw new Error(`Lỗi tải địa giới: ${response.status}`)
  return response.json() as Promise<T>
}

export function provincesQueryOptions() {
  return queryOptions({
    queryKey: ["vn-address", "provinces"],
    queryFn: () => getJson<AdminUnit[]>("/p/"),
    staleTime: Infinity,
  })
}

export function wardsQueryOptions(provinceCode: number | undefined) {
  return queryOptions({
    queryKey: ["vn-address", "wards", provinceCode],
    queryFn: async () =>
      (await getJson<{ wards: AdminUnit[] }>(`/p/${provinceCode}?depth=2`))
        .wards,
    enabled: provinceCode !== undefined,
    staleTime: Infinity,
  })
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
