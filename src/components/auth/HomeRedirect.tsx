import { Navigate } from "react-router-dom"

import { getHomePath } from "@/lib/home-path"
import { useAuthStore } from "@/stores/auth-store"

/** Route gốc "/": chuyển tới trang đầu tiên phù hợp với quyền của người dùng. */
export function HomeRedirect() {
  const user = useAuthStore((state) => state.user)
  return <Navigate to={getHomePath(user)} replace />
}
