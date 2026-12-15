import {
  AlertCircle,
  ChevronDown,
  ClipboardList,
  Plus,
  Printer,
} from "lucide-react"
import { useState } from "react"

import { MEDICAL_RECORD_TABS } from "@/app/medical-records/constants/tab-values"
import { formatIsoDateToVi } from "@/app/medical-records/constants/visit-form"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ExamSlipPrintSheet } from "./ExamSlip/ExamSlipPrintSheet"

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: string | number
  tone: "emerald" | "amber" | "indigo"
}) {
  const toneClass = {
    emerald: "border-emerald-100 bg-emerald-50/70 text-emerald-800",
    amber: "border-amber-100 bg-amber-50/60 text-amber-700",
    indigo: "border-indigo-100 bg-indigo-50/60 text-indigo-700",
  }[tone]

  return (
    <div
      className={cn(
        "rounded-lg border px-2.5 py-1 text-center sm:min-w-[72px]",
        toneClass
      )}
    >
      <p className="font-display text-sm leading-tight font-bold sm:text-base">
        {value}
      </p>
      <p className="text-[9px] font-bold tracking-wider uppercase opacity-80">
        {label}
      </p>
    </div>
  )
}

export default function PatientProfile() {
  const {
    activePatient,
    activeVisit,
    setActiveTab,
    setPrintRequested,
    openAddVisitModal,
  } = useMedicalRecordContext()

  const [expanded, setExpanded] = useState(false)

  /** Chuyển sang tab Bệnh án rồi in — form sẽ tự gọi window.print() khi tải xong */
  const handleExportBA = () => {
    setActiveTab(MEDICAL_RECORD_TABS.MEDICAL_CASE)
    setPrintRequested(true)
  }

  /** In phiếu khám bệnh của lần khám đang chọn */
  const handlePrintExamSlip = () => {
    document.body.dataset.printing = "exam-slip"
    window.addEventListener(
      "afterprint",
      () => delete document.body.dataset.printing,
      { once: true }
    )
    window.print()
  }

  const followUpDisplayDate = activeVisit?.followUpPlan?.followUpDate
    ? formatIsoDateToVi(activeVisit.followUpPlan.followUpDate)
    : activePatient.metricNextExamination

  const hasAlerts =
    activePatient.specialNeeds.length > 0 ||
    activePatient.dietRestrictions.length > 0
  const hasDetails =
    Boolean(activePatient.job) ||
    Boolean(activePatient.nationalId) ||
    Boolean(activePatient.address) ||
    activePatient.tags.length > 0

  return (
    <section
      className="sticky -top-3 z-20 rounded-xl border border-slate-200/60 bg-white p-3 shadow-xs sm:-top-4 sm:p-4 lg:-top-6"
      id="patient-profile-card"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500/20 bg-emerald-50 text-sm font-bold text-emerald-800 select-none sm:h-12 sm:w-12 sm:text-base">
            {activePatient.avatarInitials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3
                className="font-display text-base font-bold tracking-tight text-slate-800 sm:text-lg"
                id="patient-name"
              >
                {activePatient.name}
              </h3>
              <span className="rounded-md border border-emerald-100 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                {activePatient.patientCode}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {activePatient.gender}
              {activePatient.age > 0
                ? ` · ${activePatient.age} tuổi`
                : ""} ·{" "}
              <span className="font-mono font-semibold text-slate-600">
                {activePatient.phone}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <div className="grid grid-cols-3 gap-1.5">
            <Stat
              label="Lần khám"
              value={activePatient.metricVisitsCount}
              tone="emerald"
            />
            <Stat
              label="Ngày đ.trị"
              value={activePatient.metricTreatmentDays}
              tone="amber"
            />
            <Stat label="Tái khám" value={followUpDisplayDate} tone="indigo" />
          </div>

          <Button
            id="export-ba-btn"
            variant="outline"
            onClick={handleExportBA}
            className="h-9 gap-1.5 text-xs font-bold"
          >
            <Printer className="h-4 w-4" />
            Xuất bệnh án
          </Button>

          <Button
            id="export-exam-slip-btn"
            variant="outline"
            onClick={handlePrintExamSlip}
            className="h-9 gap-1.5 text-xs font-bold"
          >
            <ClipboardList className="h-4 w-4" />
            Phiếu khám bệnh
          </Button>

          <Button
            id="add-visit-btn"
            onClick={openAddVisitModal}
            className="h-9 gap-1.5 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            Thêm lần khám
          </Button>
        </div>
      </div>

      {hasAlerts && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {activePatient.dietRestrictions.length > 0 && (
            <div className="flex items-center gap-1 rounded-md border border-red-100 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>Kiêng: {activePatient.dietRestrictions.join(", ")}</span>
            </div>
          )}
          {activePatient.specialNeeds.map((need) => (
            <span
              key={need}
              className="rounded-md border border-amber-100 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800"
            >
              {need}
            </span>
          ))}
        </div>
      )}

      {hasDetails && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
          >
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform",
                expanded && "rotate-180"
              )}
            />
            {expanded ? "Thu gọn" : "Xem thêm thông tin"}
          </button>

          {expanded && (
            <div className="mt-2 space-y-1.5 text-xs text-slate-600">
              {activePatient.job && (
                <p>
                  <span className="text-slate-400">Nghề nghiệp: </span>
                  {activePatient.job}
                </p>
              )}
              {activePatient.nationalId && (
                <p>
                  <span className="text-slate-400">CCCD / CMND: </span>
                  <span className="font-mono">{activePatient.nationalId}</span>
                </p>
              )}
              {activePatient.address && (
                <p>
                  <span className="text-slate-400">Địa chỉ: </span>
                  {activePatient.address}
                </p>
              )}
              {activePatient.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activePatient.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-rose-100 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ExamSlipPrintSheet patient={activePatient} visit={activeVisit} />
    </section>
  )
}
