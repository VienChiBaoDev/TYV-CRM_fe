import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import type { AuthUser } from "@/interfaces/auth"
import { userHasPermission } from "@/lib/permissions"

/**
 * Trang đầu tiên sau khi đăng nhập (và ở đường dẫn gốc "/").
 * Người không có `patients:read` không mở được danh sách khách hàng,
 * nên vào Dashboard; những người còn lại vào Hồ sơ bệnh án.
 */
export function getHomePath(
  user: Pick<AuthUser, "permissions" | "role"> | null | undefined
): string {
  return userHasPermission(user, PERMISSIONS.PATIENTS_READ)
    ? urlPaths.medicalRecordList
    : urlPaths.dashboard
}
