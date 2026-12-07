import {
  CalendarClock,
  ExternalLink,
  LogIn,
  MoreHorizontal,
  Pencil,
  UserPlus,
} from "lucide-react"
import { useNavigate } from "react-router-dom"

import { DataTablePagination } from "@/components/data-table/data-table-pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { urlPaths } from "@/constants/urlPaths"
import { formatIsoDateToVi, toIsoDate } from "@/lib/date-vi"
import { cn } from "@/lib/utils"
import { getCustomerStatusMeta } from "@/app/medical-records/constants/customer-status"
import type { Patient } from "../../data/patientService"

interface PatientTableProps {
  patients: Patient[]
  loading: boolean
  pageIndex: number // page - 1 (0-based)
  pageCount: number
  total: number
  onPageChange: (pageIndex: number) => void
  onEditPatient: (patientId: string) => void
  /** Từ khóa đang tìm (đã trim) — để chọn thông điệp và gợi ý tạo khách mới khi không có kết quả. */
  searchText: string
  onCheckIn: (patient: Patient) => void
  /** User chỉ thấy khách được phân công (không phải ADMIN). */
  restrictedToAssigned: boolean
}

const COLUMN_COUNT = 5

/** "2026-12-10T00:00:00.000Z" hoặc "2026-12-10" → "10/12/2026". */
function formatFollowUp(value: string): string {
  return formatIsoDateToVi(value.slice(0, 10))
}

function isOverdue(value: string): boolean {
  return value.slice(0, 10) < toIsoDate(new Date())
}

/** Chuỗi chỉ gồm chữ số/dấu phân cách → coi là SĐT, còn lại là tên. */
function buildCreatePath(searchText: string): string {
  const isPhone = /^[\d\s+.-]+$/.test(searchText)
  const query = new URLSearchParams(
    isPhone ? { phone: searchText } : { name: searchText }
  )
  return `${urlPaths.medicalRecordCreate}?${query.toString()}`
}

function EmptyState({
  searchText,
  restrictedToAssigned,
  onCreateNew,
}: Pick<PatientTableProps, "searchText" | "restrictedToAssigned"> & {
  onCreateNew: (path: string) => void
}) {
  if (searchText) {
    return (
      <>
        <p className="font-medium text-slate-600">Không tìm thấy khách hàng</p>
        <p className="mt-1 text-xs">
          Kiểm tra lại số điện thoại, tên hoặc mã khách hàng. Nếu là khách mới,
          tạo hồ sơ và check-in ngay.
        </p>
        <Button
          className="mt-3"
          onClick={() => onCreateNew(buildCreatePath(searchText))}
        >
          <UserPlus className="h-4 w-4" />
          Khách mới: {searchText}
        </Button>
      </>
    )
  }
  if (restrictedToAssigned) {
    return (
      <>
        <p className="font-medium text-slate-600">
          Bạn chưa được phân công khách hàng nào
        </p>
        <p className="mt-1 text-xs">
          Tài khoản này chỉ thấy khách do mình phụ trách. Liên hệ quản trị viên
          để được phân công.
        </p>
      </>
    )
  }
  return <p className="font-medium text-slate-600">Chưa có khách hàng nào</p>
}

export function PatientTable({
  patients,
  loading,
  pageIndex,
  pageCount,
  total,
  onPageChange,
  onEditPatient,
  searchText,
  onCheckIn,
  restrictedToAssigned,
}: PatientTableProps) {
  const navigate = useNavigate()

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
        <div className="text-sm font-medium text-slate-700">Danh sách</div>
        <span className="text-xs text-slate-500">
          Tổng: <span className="font-semibold text-slate-700">{total}</span>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-[#f8fbfb] text-xs font-semibold text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Tái khám</th>
              <th className="px-4 py-3">Nguồn / Người giới thiệu</th>
              <th className="w-40 px-4 py-3" aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="px-4 py-4" colSpan={COLUMN_COUNT}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-3 w-40" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            ) : patients.length === 0 ? (
              <tr>
                <td
                  colSpan={COLUMN_COUNT}
                  className="px-4 py-12 text-center text-slate-400"
                >
                  <EmptyState
                    searchText={searchText}
                    onCreateNew={(path) => navigate(path)}
                    restrictedToAssigned={restrictedToAssigned}
                  />
                </td>
              </tr>
            ) : (
              patients.map((row) => {
                const status = getCustomerStatusMeta(row.customerStatus)
                const followUp = row.nextFollowUpDate
                const overdue = followUp ? isOverdue(followUp) : false

                return (
                  <tr
                    key={row.id}
                    onClick={() => navigate(urlPaths.medicalRecords(row.id))}
                    className="cursor-pointer border-b border-gray-100 transition-colors hover:bg-emerald-50/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
                          {row.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-medium text-slate-800">
                              {row.fullName}
                            </span>
                            {row.isVip && (
                              <Badge className="h-4 border-amber-200 bg-amber-50 px-1.5 text-[10px] text-amber-700">
                                VIP
                              </Badge>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-emerald-600">
                              {row.patientCode}
                            </span>
                            <span className="font-mono">{row.phone}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={cn("font-medium", status.className)}
                      >
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {followUp ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 text-xs font-medium",
                            overdue ? "text-red-600" : "text-slate-700"
                          )}
                        >
                          <CalendarClock className="h-3.5 w-3.5" />
                          {formatFollowUp(followUp)}
                          {overdue && (
                            <span className="text-[10px] font-semibold uppercase">
                              Quá hạn
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>
                        {row.source ?? (
                          <span className="text-slate-400">—</span>
                        )}
                      </div>
                      {row.referrer?.fullName && (
                        <div className="mt-0.5 text-xs text-slate-500">
                          GT: {row.referrer.fullName}
                        </div>
                      )}
                    </td>
                    <td
                      className="px-4 py-3 text-right whitespace-nowrap"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="mr-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        onClick={() => onCheckIn(row)}
                      >
                        <LogIn />
                        Check-in
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`Thao tác với ${row.fullName}`}
                            className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onSelect={() =>
                              navigate(urlPaths.medicalRecords(row.id))
                            }
                          >
                            <ExternalLink />
                            Mở hồ sơ
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => onEditPatient(row.id)}
                          >
                            <Pencil />
                            Sửa thông tin
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
        <div className="flex justify-end border-t border-gray-200 p-3">
          <DataTablePagination
            pageIndex={pageIndex}
            pageCount={Math.max(pageCount, 1)}
            onPageChange={onPageChange}
          />
        </div>
      </div>
    </div>
  )
}
