import { useQuery } from "@tanstack/react-query"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import ModalCustomer from "@/app/medical-records/components/MedicalRecordList/ModalCustomer"
import type { Patient } from "@/app/medical-records/data/patientService"
import { patientListQueryOptions } from "@/app/medical-records/queries/patient-query"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useDebounce } from "@/hooks/useDebounce"
import { useAuthStore } from "@/stores/auth-store"

import { DEFAULT_LIMIT } from "@/types/pagination"
import { cn } from "@/lib/utils"
import { CheckInDialog } from "./List/CheckInDialog"
import { ListFilters } from "./List/ListFilters"
import { PatientTable } from "./List/PatientTable"
import { TodayQueue } from "./List/TodayQueue"

const SEARCH_DEBOUNCE_MS = 300

type ListView = "all" | "today"

const VIEW_TABS: { value: ListView; label: string }[] = [
  { value: "all", label: "Tất cả khách" },
  { value: "today", label: "Hôm nay" },
]

export default function MedicalRecordList() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null)
  const [checkInPatient, setCheckInPatient] = useState<Patient | null>(null)
  const [view, setView] = useState<ListView>("all")

  const { activeClinicId } = useActiveClinic()
  const role = useAuthStore((state) => state.user?.role)
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const appliedSearch = debouncedSearch.trim()

  const patientFilters = useMemo(
    () => ({
      clinicId: activeClinicId ?? undefined,
      search: appliedSearch || undefined,
      page,
      limit: DEFAULT_LIMIT,
    }),
    [activeClinicId, appliedSearch, page]
  )

  const { data, isLoading, isError } = useQuery(
    patientListQueryOptions(patientFilters)
  )

  const patients = data?.data ?? []
  const meta = data?.meta

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const showPatientsLoading = !activeClinicId || isLoading

  useEffect(() => {
    if (isError) {
      toast.error("Không tải được danh sách khách hàng")
    }
  }, [isError])

  // Khi đổi cơ sở → reset page + search
  useEffect(() => {
    setTimeout(() => {
      setPage(1)
      setSearch("")
    }, 0)
  }, [activeClinicId])

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-6">
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <ListFilters search={search} onSearchChange={handleSearchChange} />
        <div
          role="tablist"
          aria-label="Chế độ xem"
          className="mb-4 inline-flex rounded-lg bg-slate-100 p-0.5"
        >
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={view === tab.value}
              onClick={() => setView(tab.value)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                view === tab.value
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {view === "today" ? (
          <TodayQueue clinicId={activeClinicId} searchText={appliedSearch} />
        ) : (
          <PatientTable
            patients={patients}
            loading={showPatientsLoading}
            pageIndex={page - 1}
            pageCount={meta?.totalPages ?? 1}
            total={meta?.total ?? 0}
            onPageChange={(nextIndex) => setPage(nextIndex + 1)}
            onEditPatient={setEditingPatientId}
            searchText={appliedSearch}
            onCheckIn={setCheckInPatient}
            restrictedToAssigned={role === "DOCTOR" || role === "ASSISTANT"}
          />
        )}
      </div>

      <CheckInDialog
        key={`check-in-${checkInPatient?.id ?? "closed"}`}
        patient={checkInPatient}
        clinicId={activeClinicId}
        open={checkInPatient !== null}
        onOpenChange={(open) => {
          if (!open) setCheckInPatient(null)
        }}
      />

      <ModalCustomer
        key={`edit-${editingPatientId ?? "closed"}`}
        patientId={editingPatientId}
        open={editingPatientId !== null}
        onOpenChange={(open) => {
          if (!open) setEditingPatientId(null)
        }}
      />
    </div>
  )
}
