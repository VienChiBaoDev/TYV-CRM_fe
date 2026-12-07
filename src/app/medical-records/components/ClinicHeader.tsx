import { ArrowLeft, FileText } from "lucide-react"
import { Link } from "react-router-dom"

import { urlPaths } from "@/constants/urlPaths"

export default function ClinicHeader() {
  return (
    <header
      className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-6 sm:py-3"
      id="top-bar"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to={urlPaths.medicalRecordList}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Danh sách khách hàng
        </Link>
        <span className="font-display flex min-w-0 items-center gap-1.5 text-sm font-bold text-slate-800 sm:text-base">
          <FileText className="h-4 w-4 shrink-0 text-emerald-700 sm:h-5 sm:w-5" />
          <span className="truncate">Hồ sơ bệnh án</span>
        </span>
      </div>
    </header>
  )
}
