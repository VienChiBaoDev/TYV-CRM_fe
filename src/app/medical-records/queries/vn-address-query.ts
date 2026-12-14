import { queryOptions } from "@tanstack/react-query"

import type { AdminUnit } from "@/app/medical-records/utils/address"

/**
 * Danh mục hành chính 2 cấp (từ 07/2025), API công khai, không cần key.
 * Dùng fetch thuần để không gửi kèm token đăng nhập ra ngoài.
 */
const API_URL = "https://provinces.open-api.vn/api/v2"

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
