import { Link } from "react-router-dom"
import { FileQuestion, Home } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getHomePath } from "@/lib/home-path"
import { useAuthStore } from "@/stores/auth-store"

export function NotFoundPage() {
  const user = useAuthStore((state) => state.user)
  const homeTo = getHomePath(user)

  return (
    <div className="mx-2 mt-50 max-w-2xl space-y-4 rounded-2xl border-gray-500 py-8 text-center shadow-2xl md:mx-auto md:border md:px-18">
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-600 shadow-inner">
        <FileQuestion className="h-18 w-18" />
      </div>
      <h3 className="font-display text-2xl font-bold text-primary">
        Không tìm thấy trang
      </h3>
      <p className="font-sans text-sm leading-relaxed text-slate-600">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi. Vui lòng kiểm
        tra lại hoặc quay về trang chủ.
      </p>
      <Button asChild>
        <Link to={homeTo} className="flex items-center gap-2">
          <Home className="h-4 w-4" />
          Về trang chủ
        </Link>
      </Button>
    </div>
  )
}