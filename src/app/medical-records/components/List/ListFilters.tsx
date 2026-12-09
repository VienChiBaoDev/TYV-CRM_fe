import { useQuery } from "@tanstack/react-query"
import {
  Building2,
  FileUp,
  MoreHorizontal,
  Search,
  UserPlus,
  X,
} from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { urlPaths } from "@/constants/urlPaths"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import { useClinicStore } from "@/stores/clinic-store"
import { PatientImportDialog } from "./PatientImportDialog"

interface ListFiltersProps {
  search: string
  onSearchChange: (value: string) => void
}

export function ListFilters({ search, onSearchChange }: ListFiltersProps) {
  const [importOpen, setImportOpen] = useState(false)
  const navigate = useNavigate()
  const activeClinicId = useClinicStore((state) => state.activeClinicId)
  const setActiveClinicId = useClinicStore((state) => state.setActiveClinicId)
  const { data: clinicOptions = [] } = useQuery(clinicOptionsQueryOptions())

  return (
    <div className="mb-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-800">Khách hàng</h2>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate(urlPaths.medicalRecordCreate)}
            className="shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            Khách mới
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Thêm tùy chọn">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setImportOpen(true)}>
                <FileUp />
                Import từ Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <div className="flex shrink-0 items-center gap-1.5">
          <Building2 className="h-4 w-4 text-emerald-600" />
          <Select
            value={activeClinicId ?? ""}
            onValueChange={(value) => setActiveClinicId(value || null)}
          >
            <SelectTrigger className="w-[180px] bg-white text-sm">
              <SelectValue placeholder="Chọn cơ sở" />
            </SelectTrigger>
            <SelectContent>
              {clinicOptions.map((clinic) => (
                <SelectItem key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên, SĐT, mã khách hàng"
            className="h-8 bg-white px-8 text-sm"
          />
          {search && (
            <button
              type="button"
              aria-label="Xóa tìm kiếm"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <PatientImportDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  )
}
