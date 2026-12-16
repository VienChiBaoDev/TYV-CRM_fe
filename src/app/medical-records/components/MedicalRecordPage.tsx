import { useSearchParams } from "react-router-dom"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CARE_VIEW_QUERY_KEY,
  CARE_VIEWS,
  MEDICAL_RECORD_TABS,
  parseCareView,
  type CareView,
} from "@/app/medical-records/constants/tab-values"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import ClinicHeader from "@/app/medical-records/components/ClinicHeader"
import PatientProfile from "@/app/medical-records/components/PatientProfile"
import Timeline from "@/app/medical-records/components/Timeline"
import VisitDetails from "@/app/medical-records/components/VisitDetails"
import { VisitFormModal } from "@/app/medical-records/components/VisitFormModal"
import { cn } from "@/lib/utils"
import { ClinicalTab } from "./Clinical/ClinicalTab"
import PatientPayments from "./Payments/PatientPayments"
import PatientServices from "./Services/PatientServices"
import Treatment from "./Treatment/Treatment"
import MedicalCaseForm from "./MedicalCase/MedicalCaseForm"
import { ExamSlipTab } from "./ExamSlip/ExamSlipTab"

const CARE_VIEW_OPTIONS: ReadonlyArray<{ value: CareView; label: string }> = [
  { value: CARE_VIEWS.SERVICES, label: "Dịch vụ đã chốt" },
  { value: CARE_VIEWS.TREATMENT, label: "Buổi điều trị" },
]

/** Tab "Dịch vụ & Điều trị": gộp dịch vụ đã chốt và các buổi điều trị. */
function CareTab() {
  const [searchParams, setSearchParams] = useSearchParams()
  const view = parseCareView(searchParams.get(CARE_VIEW_QUERY_KEY))

  const changeView = (next: CareView) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        params.set(CARE_VIEW_QUERY_KEY, next)
        return params
      },
      { replace: true }
    )
  }

  // Tab nằm cùng hàng với nút hành động của từng màn (Thêm mới / Điều trị)
  const viewSwitcher = (
    <div
      role="tablist"
      aria-label="Dịch vụ và điều trị"
      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1"
    >
      {CARE_VIEW_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={view === option.value}
          onClick={() => changeView(option.value)}
          className={cn(
            "cursor-pointer rounded-md px-4 py-1.5 text-sm font-semibold transition-colors",
            view === option.value
              ? "bg-emerald-700 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )

  return view === CARE_VIEWS.SERVICES ? (
    <PatientServices toolbarStart={viewSwitcher} />
  ) : (
    <Treatment toolbarStart={viewSwitcher} />
  )
}

export function MedicalRecordPage() {
  const { activeTab, setActiveTab, visitModalMode } = useMedicalRecordContext()

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ClinicHeader />

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3 sm:p-4 lg:p-6">
        <PatientProfile />

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as typeof activeTab)}
        >
          <TabsList className="h-auto w-full justify-start overflow-x-auto">
            <TabsTrigger value={MEDICAL_RECORD_TABS.CLINICAL}>
              Lâm sàng
            </TabsTrigger>
            <TabsTrigger value={MEDICAL_RECORD_TABS.VISITS}>
              Lần khám
            </TabsTrigger>
            <TabsTrigger value={MEDICAL_RECORD_TABS.CARE}>
              Dịch vụ &amp; Điều trị
            </TabsTrigger>
            <TabsTrigger value={MEDICAL_RECORD_TABS.PAYMENTS}>
              Thanh toán
            </TabsTrigger>
            <TabsTrigger value={MEDICAL_RECORD_TABS.MEDICAL_CASE}>
              Bệnh án
            </TabsTrigger>
            <TabsTrigger value={MEDICAL_RECORD_TABS.EXAM_SLIP}>
              Phiếu khám bệnh
            </TabsTrigger>
          </TabsList>

          <TabsContent value={MEDICAL_RECORD_TABS.CLINICAL}>
            <ClinicalTab />
          </TabsContent>

          <TabsContent value={MEDICAL_RECORD_TABS.VISITS}>
            <div className="space-y-2">
              <Timeline />
              <VisitDetails />
            </div>
          </TabsContent>

          <TabsContent value={MEDICAL_RECORD_TABS.CARE}>
            <CareTab />
          </TabsContent>

          <TabsContent value={MEDICAL_RECORD_TABS.PAYMENTS}>
            <PatientPayments />
          </TabsContent>

          <TabsContent value={MEDICAL_RECORD_TABS.MEDICAL_CASE}>
            <MedicalCaseForm />
          </TabsContent>

          <TabsContent value={MEDICAL_RECORD_TABS.EXAM_SLIP}>
            <ExamSlipTab />
          </TabsContent>
        </Tabs>
      </div>

      {visitModalMode && <VisitFormModal />}
    </div>
  )
}
