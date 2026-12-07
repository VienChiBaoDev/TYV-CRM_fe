import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { X } from "lucide-react"
import {
  type Visit,
  type VisitFollowUpPlan,
} from "@/app/medical-records/interfaces/types"
import {
  computeAssessmentDateIso,
  getDefaultFollowUpPlan,
} from "@/app/medical-records/constants/visit-form"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import {
  getPrescriptionHerbsTotal,
  hasPricedHerbs,
} from "@/app/medical-records/utils/herb-pricing"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import {
  MODAL_CONFIG,
  buildSelectOptionsWithCurrent,
  REMINDER_OPTIONS,
} from "./VisitForm/visit-form-config"
import { useVisitAiTools } from "./VisitForm/use-visit-ai-tools"
import { VisitGeneralSection } from "./VisitForm/VisitGeneralSection"
import { VisitExamSection } from "./VisitForm/VisitExamSection"
import { VisitPrescriptionSection } from "./VisitForm/VisitPrescriptionSection"
import { VisitHerbsSection } from "./VisitForm/VisitHerbsSection"
import { VisitDiagnosisSection } from "./VisitForm/VisitDiagnosisSection"
import { VisitFollowUpSection } from "./VisitForm/VisitFollowUpSection"
import { VisitFormFooter } from "./VisitForm/VisitFormFooter"

export function VisitFormModal() {
  const {
    visitModalMode,
    closeVisitModal,
    visitForm,
    setVisitForm,
    handleVisitSubmit,
    isSubmittingVisit,
    visitSubmitError,
    activeClinicId,
    activePatient,
    selectedMedicine,
    setSelectedMedicine,
    tempHerbQuantity,
    setTempHerbQuantity,
    tempHerbDecoctionOrder,
    setTempHerbDecoctionOrder,
    tempHerbDecoctionPrep,
    setTempHerbDecoctionPrep,
    addHerbToVisit,
    removeHerbFromVisit,
  } = useMedicalRecordContext()

  const visit = visitForm
  const updateVisit = (patch: Partial<Visit>) => {
    setVisitForm({ ...visit, ...patch })
  }
  const aiTools = useVisitAiTools({
    patientId: activePatient?.id,
    visit,
    updateVisit,
  })

  const { data: clinicOptions = [] } = useQuery(clinicOptionsQueryOptions())
  const locationOptions = useMemo(
    () =>
      clinicOptions.map((clinic) => ({
        value: clinic.name,
        label: clinic.name,
      })),
    [clinicOptions]
  )

  const { doctorOptions, isLoading: isDoctorsLoading } = useStaffPickerOptions(
    !!visitModalMode,
    activeClinicId ?? undefined
  )

  const followUpPlanForOptions = {
    ...getDefaultFollowUpPlan(),
    ...visitForm.followUpPlan,
  }

  const doctorSelectOptions = useMemo(
    () =>
      buildSelectOptionsWithCurrent(
        doctorOptions.map((doctor) => ({
          value: doctor.label,
          label: doctor.label,
        })),
        visitForm.doctor
      ),
    [doctorOptions, visitForm.doctor]
  )

  const reminderSelectOptions = useMemo(
    () =>
      buildSelectOptionsWithCurrent(
        REMINDER_OPTIONS,
        String(followUpPlanForOptions.reminderDaysBefore)
      ),
    [followUpPlanForOptions.reminderDaysBefore]
  )

  if (!visitModalMode) return null

  const mode = visitModalMode

  const quantityNumber = Number(tempHerbQuantity)
  const previewLineTotal =
    selectedMedicine && Number.isFinite(quantityNumber) && quantityNumber > 0
      ? selectedMedicine.unitPrice * quantityNumber
      : 0
  const herbs = visit.herbs ?? []
  const prescriptionTotal = getPrescriptionHerbsTotal(herbs)
  const showPrescriptionTotal = hasPricedHerbs(herbs)
  const canAddHerb =
    !!selectedMedicine && Number.isFinite(quantityNumber) && quantityNumber > 0

  const { icon: Icon, title, submitLabel } = MODAL_CONFIG[mode]

  const followUpPlan = {
    ...getDefaultFollowUpPlan(),
    ...visit.followUpPlan,
  }

  const assessmentDateIso = computeAssessmentDateIso(
    followUpPlan.followUpDate,
    followUpPlan.reminderDaysBefore
  )

  const updateFollowUpPlan = (patch: Partial<VisitFollowUpPlan>) => {
    setVisitForm({
      ...visit,
      followUpPlan: {
        ...followUpPlan,
        ...patch,
      },
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto border bg-slate-900/65 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90dvh] w-full max-w-7xl animate-in overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl duration-150 zoom-in-95 fade-in">
        <button
          type="button"
          onClick={closeVisitModal}
          className="absolute top-4 right-4 cursor-pointer rounded-full p-1 text-slate-400 transition-colors hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-slate-850 font-display flex items-center gap-2 border-b border-slate-100 pb-3 text-lg font-bold">
          <Icon className="h-5 w-5 text-emerald-700" />
          {title}
        </h3>

        <form onSubmit={handleVisitSubmit} className="mt-4 space-y-4">
          <VisitGeneralSection
            visit={visit}
            updateVisit={updateVisit}
            doctorSelectOptions={doctorSelectOptions}
            isDoctorsLoading={isDoctorsLoading}
            locationOptions={locationOptions}
          />
          <VisitExamSection visit={visit} updateVisit={updateVisit} />
          <VisitPrescriptionSection
            visit={visit}
            updateVisit={updateVisit}
            isSubmittingVisit={isSubmittingVisit}
            aiTools={aiTools}
          />
          <VisitHerbsSection
            herbs={herbs}
            selectedMedicine={selectedMedicine}
            setSelectedMedicine={setSelectedMedicine}
            tempHerbQuantity={tempHerbQuantity}
            setTempHerbQuantity={setTempHerbQuantity}
            tempHerbDecoctionOrder={tempHerbDecoctionOrder}
            setTempHerbDecoctionOrder={setTempHerbDecoctionOrder}
            tempHerbDecoctionPrep={tempHerbDecoctionPrep}
            setTempHerbDecoctionPrep={setTempHerbDecoctionPrep}
            previewLineTotal={previewLineTotal}
            canAddHerb={canAddHerb}
            prescriptionTotal={prescriptionTotal}
            showPrescriptionTotal={showPrescriptionTotal}
            onAddHerb={addHerbToVisit}
            onRemoveHerb={removeHerbFromVisit}
          />
          <VisitDiagnosisSection visit={visit} updateVisit={updateVisit} />
          <VisitFollowUpSection
            followUpPlan={followUpPlan}
            assessmentDateIso={assessmentDateIso}
            reminderSelectOptions={reminderSelectOptions}
            updateFollowUpPlan={updateFollowUpPlan}
          />
          <VisitFormFooter
            isSubmittingVisit={isSubmittingVisit}
            visitSubmitError={visitSubmitError}
            submitLabel={submitLabel}
            onClose={closeVisitModal}
          />
        </form>
      </div>
    </div>
  )
}
