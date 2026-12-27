import { medicineAvailabilityQueryOptions } from "@/app/inventory/queries/inventory-query"
import { DEFAULT_HERB_USAGE_METHOD } from "@/app/medical-records/constants/herb-usage-method"
import {
  computeAssessmentDateIso,
  emptyVisitPrescription,
  getDefaultFollowUpPlan,
} from "@/app/medical-records/constants/visit-form"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import {
  type Visit,
  type VisitFollowUpPlan,
} from "@/app/medical-records/interfaces/types"
import { visitIntakesQueryOptions } from "@/app/medical-records/queries/visit-intake-query"
import {
  blockMessagesForHerbs,
  medicineIdsFromPrescriptions,
} from "@/app/medical-records/utils/herb-stock-guard"
import { isPregnantStatus } from "@/app/medical-records/utils/herb-warnings"
import { processingFeesQueryOptions } from "@/app/settings/queries/processing-fee-query"
import { Button } from "@/components/ui/button"
import { PERMISSIONS } from "@/constants/permissions"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { useCan } from "@/lib/permissions"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Copy, X } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef } from "react"
import { toast } from "sonner"
import { useVisitAiTools } from "./VisitForm/use-visit-ai-tools"
import {
  buildSelectOptionsWithCurrent,
  MODAL_CONFIG,
  REMINDER_OPTIONS,
} from "./VisitForm/visit-form-config"
import { VisitDiagnosisSection } from "./VisitForm/VisitDiagnosisSection"
import { VisitExamSection } from "./VisitForm/VisitExamSection"
import { VisitFollowUpSection } from "./VisitForm/VisitFollowUpSection"
import { VisitFormFooter } from "./VisitForm/VisitFormFooter"
import { VisitGeneralSection } from "./VisitForm/VisitGeneralSection"
import { VisitIndicationsSection } from "./VisitForm/VisitIndicationsSection"
import { VisitPrescriptionsSection } from "./VisitForm/VisitPrescriptionsSection"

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
    previousVisit,
    copyFromPreviousVisit,
  } = useMedicalRecordContext()

  const canPrescribe = useCan(PERMISSIONS.VISITS_PRESCRIBE)
  const queryClient = useQueryClient()
  const pendingHerbDraftsRef = useRef<string[]>([])
  const onPendingHerbDraftsChange = useCallback((herbNames: string[]) => {
    pendingHerbDraftsRef.current = herbNames
  }, [])
  const visit = visitForm
  const updateVisit = (patch: Partial<Visit>) => {
    setVisitForm({ ...visit, ...patch })
  }
  const prescriptions =
    visit.prescriptions && visit.prescriptions.length > 0
      ? visit.prescriptions
      : [emptyVisitPrescription()]
  // Thêm lần khám mới: đơn thuốc chưa có vị nào được điền sẵn phí theo cách dùng (đúng một lần mỗi lần mở form).
  // Không áp cho lần khám đang sửa để không đổi giá đơn đã lưu.
  const { data: processingFees } = useQuery(processingFeesQueryOptions())
  const feeFilledFor = useRef<string | null>(null)
  useEffect(() => {
    if (visitModalMode !== "add") {
      feeFilledFor.current = null
      return
    }
    if (!processingFees || feeFilledFor.current === "add") return
    feeFilledFor.current = "add"
    const next = prescriptions.map((item) => {
      if (item.herbs.length > 0 || item.preparationFee) return item
      const fee =
        processingFees.find(
          (entry) =>
            entry.usageMethod ===
            (item.usageMethod ?? DEFAULT_HERB_USAGE_METHOD)
        )?.fee ?? 0
      return fee > 0 ? { ...item, preparationFee: fee } : item
    })
    if (next.some((item, index) => item !== prescriptions[index])) {
      updateVisit({ prescriptions: next })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processingFees, visitModalMode])

  const aiTools = useVisitAiTools({
    patientId: activePatient?.id,
    visit,
    prescriptions,
    updateVisit,
  })

  // Phiếu lâm sàng mới nhất (BE trả theo createdAt giảm dần) quyết định cảnh báo PNCT khi kê đơn
  const { data: intakes = [] } = useQuery(
    visitIntakesQueryOptions(activePatient?.id ?? "")
  )
  const isPregnant = isPregnantStatus(intakes[0]?.pregnancyStatus)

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

  const onVisitFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const pending = pendingHerbDraftsRef.current
    if (pending.length > 0) {
      const list = pending.join(", ")
      toast.error(
        pending.length === 1
          ? `Bạn đang nhập dở vị «${list}» nhưng chưa bấm Thêm vị. Hãy thêm vị hoặc xóa vị đang nhập dở rồi mới lưu.`
          : `Bạn đang nhập dở ${pending.length} vị (${list}) nhưng chưa bấm Thêm vị. Hãy thêm vị hoặc xóa vị đang nhập dở rồi mới lưu.`
      )
      return
    }
    if (canPrescribe) {
      const medicineIds = medicineIdsFromPrescriptions(prescriptions)
      if (medicineIds.length > 0) {
        if (!activeClinicId) {
          toast.error(
            "Chọn cơ sở trên thanh menu để kiểm tra kho trước khi lưu."
          )
          return
        }
        try {
          const stockRows = await queryClient.fetchQuery(
            medicineAvailabilityQueryOptions(activeClinicId, medicineIds)
          )
          const stockById = new Map(
            stockRows.map((row) => [row.medicineId, row])
          )
          const blocked = blockMessagesForHerbs(
            prescriptions.flatMap((rx) => rx.herbs),
            prescriptions,
            stockById,
            "save"
          )
          if (blocked.length > 0) {
            toast.error(blocked[0], {
              description: blocked.slice(1).join("\n") || undefined,
              duration: 8000,
            })
            return
          }
        } catch {
          toast.error("Không kiểm tra được tồn kho. Thử lại sau.")
          return
        }
      }
    }
    await handleVisitSubmit(e)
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

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pr-8 pb-3">
          <h3 className="text-slate-850 font-display flex items-center gap-2 text-lg font-bold">
            <Icon className="h-5 w-5 text-emerald-700" />
            {title}
          </h3>
          {mode === "edit" && previousVisit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmittingVisit}
              onClick={() => {
                copyFromPreviousVisit()
                toast.success(
                  `Đã chép dữ liệu lần khám ${previousVisit.visitNumber}. Bấm "Hủy bỏ" nếu muốn bỏ thay đổi.`
                )
              }}
            >
              <Copy />
              Copy dữ liệu lần khám trước ({previousVisit.visitNumber} ·{" "}
              {previousVisit.date})
            </Button>
          )}
        </div>

        <form onSubmit={onVisitFormSubmit} className="mt-4 space-y-4">
          <VisitGeneralSection
            visit={visit}
            updateVisit={updateVisit}
            doctorSelectOptions={doctorSelectOptions}
            isDoctorsLoading={isDoctorsLoading}
            locationOptions={locationOptions}
          />
          <VisitExamSection visit={visit} updateVisit={updateVisit} />
          {canPrescribe ? (
            <>
              <VisitPrescriptionsSection
                prescriptions={prescriptions}
                onChange={(next) => updateVisit({ prescriptions: next })}
                onAdd={() =>
                  updateVisit({
                    prescriptions: [...prescriptions, emptyVisitPrescription()],
                  })
                }
                isSubmittingVisit={isSubmittingVisit}
                aiTools={aiTools}
                isPregnant={isPregnant}
                onPendingHerbDraftsChange={onPendingHerbDraftsChange}
              />
              <VisitDiagnosisSection visit={visit} updateVisit={updateVisit} />
            </>
          ) : (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              Kê đơn và chẩn đoán chỉ dành cho nhân sự được cấp quyền{" "}
              <strong>Kê đơn / chẩn đoán lần khám</strong> trong Cài đặt → phân
              quyền.
            </p>
          )}
          <VisitIndicationsSection
            indications={visit.indications ?? []}
            onChange={(next) => updateVisit({ indications: next })}
          />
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
