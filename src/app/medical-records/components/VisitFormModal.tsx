import { VisitPrescriptionBlock } from "@/app/medical-records/components/VisitPrescriptionBlock"
import {
  REMINDER_DAYS_OPTIONS,
  TREATMENT_STATUS_OPTIONS,
  VISIT_STATUSES,
  computeAssessmentDateIso,
  emptyVisitPrescription,
  formatIsoDateToVi,
  getDefaultFollowUpPlan,
} from "@/app/medical-records/constants/visit-form"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import type {
  Herb,
  Visit,
  VisitFollowUpPlan,
  VisitPrescription,
} from "@/app/medical-records/interfaces/types"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { suggestVisitPrescription } from "@/app/medical-records/services/ai-prescription-service"
import { DatePickerFieldIso } from "@/components/FieldCustom/DatePickerField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { cn } from "@/lib/utils"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import { useQuery } from "@tanstack/react-query"
import { Edit, Plus, Sparkles, X } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

const MODAL_CONFIG = {
  add: {
    icon: Plus,
    title: "Thêm lượt khám mới",
    submitLabel: "Lưu phiếu khám",
  },
  edit: {
    icon: Edit,
    title: "Cập nhật thông tin lần khám",
    submitLabel: "Lưu cập nhật",
  },
} as const

const fieldLabelClassName =
  "block text-[11px] font-bold text-slate-500 uppercase"

const selectTriggerClassName = "mt-1 h-8 w-full text-xs shadow-xs"

const longTextareaClassName =
  "border-slate-255 mt-1 min-h-[100px] w-full resize-y rounded-lg border px-3 py-1.5 text-xs whitespace-pre-wrap focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"

interface VisitFormSelectProps {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: readonly { value: string; label: string }[]
  id?: string
  disabled?: boolean
  placeholder?: string
}

function VisitFormSelect({
  label,
  value,
  onValueChange,
  options,
  id,
  disabled,
  placeholder,
}: VisitFormSelectProps) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabelClassName}>
        {label}
      </label>
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger id={id} className={selectTriggerClassName}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={4}>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-xs"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const VISIT_MODE_OPTIONS = [
  { value: "Trực tiếp", label: "Trực tiếp" },
  { value: "Online", label: "Online (Khám xa)" },
] as const

const REMINDER_OPTIONS = REMINDER_DAYS_OPTIONS.map((days) => ({
  value: String(days),
  label: `${days} ngày trước`,
}))

const TREATMENT_OPTIONS = TREATMENT_STATUS_OPTIONS.map((status) => ({
  value: status,
  label: status,
}))

function resolveLocationValue(
  location: string | undefined,
  options: readonly { value: string; label: string }[]
): string {
  const match = options.find((option) => option.value === location)
  return match?.value ?? options[0]?.value ?? location ?? ""
}

function buildSelectOptionsWithCurrent(
  options: readonly { value: string; label: string }[],
  currentValue: string | undefined
) {
  const trimmed = currentValue?.trim()
  if (!trimmed || options.some((option) => option.value === trimmed)) {
    return options
  }

  return [{ value: trimmed, label: trimmed }, ...options]
}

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
  } = useMedicalRecordContext()

  const [isSuggestingAi, setIsSuggestingAi] = useState(false)
  const [aiRationale, setAiRationale] = useState<string | null>(null)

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
  const visit = visitForm
  const onClose = closeVisitModal
  const onSubmit = handleVisitSubmit
  const onVisitChange = setVisitForm

  const { icon: Icon, title, submitLabel } = MODAL_CONFIG[mode]
  const inputClassName =
    "border-slate-250 mt-1 w-full rounded-lg border px-3 py-1.5 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"

  const updateVisit = (patch: Partial<Visit>) => {
    onVisitChange({ ...visit, ...patch })
  }

  const prescriptions =
    visit.prescriptions && visit.prescriptions.length > 0
      ? visit.prescriptions
      : [emptyVisitPrescription()]

  const updatePrescription = (index: number, next: VisitPrescription) => {
    const list = [...prescriptions]
    list[index] = next
    updateVisit({ prescriptions: list })
  }

  const addPrescription = () => {
    updateVisit({
      prescriptions: [...prescriptions, emptyVisitPrescription()],
    })
  }

  const removePrescription = (index: number) => {
    if (prescriptions.length <= 1) return
    updateVisit({
      prescriptions: prescriptions.filter((_, i) => i !== index),
    })
  }

  const handleAiSuggest = async () => {
    const patientId = activePatient?.id
    const symptoms = visit.symptoms?.trim()
    if (!patientId) {
      toast.error("Không tìm thấy thông tin bệnh nhân.")
      return
    }
    if (!symptoms) {
      toast.error("Nhập triệu chứng & bệnh sử trước khi gợi ý AI.")
      return
    }

    setIsSuggestingAi(true)
    setAiRationale(null)
    try {
      const suggestion = await suggestVisitPrescription(patientId, {
        symptoms,
        bloodPressure: visit.bloodPressure || undefined,
        pulse: visit.pulse || undefined,
        labResults: visit.labResults || undefined,
        pulseDiagnosis: visit.pulseDiagnosis
          ? {
              ta: visit.pulseDiagnosis.ta || undefined,
              huu: visit.pulseDiagnosis.huu || undefined,
              bung: visit.pulseDiagnosis.bung || undefined,
            }
          : undefined,
      })

      const herbs: Herb[] = suggestion.herbs.map((herb) => {
        const quantity = Number.parseFloat(
          herb.weight.replace(/[^\d.,]/g, "").replace(",", ".")
        )
        const qty =
          Number.isFinite(quantity) && quantity > 0 ? quantity : undefined
        return {
          name: herb.name,
          weight: herb.weight,
          medicineId: herb.medicineId ?? undefined,
          unit: herb.unit ?? undefined,
          quantity: qty,
        }
      })

      const current = prescriptions[0] ?? emptyVisitPrescription()
      updateVisit({
        prescriptions: [
          {
            ...current,
            formula: suggestion.prescriptionFormula || current.formula,
            dosage: suggestion.prescriptionDosage || current.dosage,
            herbs: herbs.length > 0 ? herbs : current.herbs,
          },
          ...prescriptions.slice(1),
        ],
      })

      setAiRationale(
        [
          suggestion.diagnosis
            ? `Chẩn đoán YHCT: ${suggestion.diagnosis}`
            : null,
          suggestion.rationale,
          ...(suggestion.warnings ?? []),
        ]
          .filter(Boolean)
          .join("\n")
      )

      const unmatched = suggestion.herbs.filter((h) => !h.matchedFromCatalog)
      if (unmatched.length > 0) {
        toast.warning(
          `Đã điền gợi ý AI. ${unmatched.length} vị chưa khớp kho — hãy chọn lại từ danh mục.`
        )
      } else {
        toast.success("Đã điền gợi ý AI — vui lòng kiểm tra trước khi lưu.")
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsSuggestingAi(false)
    }
  }

  const followUpPlan = {
    ...getDefaultFollowUpPlan(),
    ...visit.followUpPlan,
  }

  const assessmentDateIso = computeAssessmentDateIso(
    followUpPlan.followUpDate,
    followUpPlan.reminderDaysBefore
  )

  const updateFollowUpPlan = (patch: Partial<VisitFollowUpPlan>) => {
    onVisitChange({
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
          onClick={onClose}
          className="absolute top-4 right-4 cursor-pointer rounded-full p-1 text-slate-400 transition-colors hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-slate-850 font-display flex items-center gap-2 border-b border-slate-100 pb-3 text-lg font-bold">
          <Icon className="h-5 w-5 text-emerald-700" />
          {title}
        </h3>

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase">
                Tiêu đề lần khám
              </label>
              <input
                type="text"
                value={visit.title || ""}
                onChange={(e) => updateVisit({ title: e.target.value })}
                className={inputClassName}
                placeholder="e.g. Tái khám tuần 2"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase">
                Ngày khám
              </label>
              <input
                type="text"
                value={visit.date || ""}
                onChange={(e) => updateVisit({ date: e.target.value })}
                className={`${inputClassName} font-mono`}
                placeholder="DD/MM/YYYY"
                required
              />
            </div>
            <VisitFormSelect
              id="visit-doctor"
              label="Bác sĩ khám"
              value={visit.doctor || ""}
              onValueChange={(value) => updateVisit({ doctor: value })}
              options={doctorSelectOptions}
              disabled={isDoctorsLoading}
              placeholder="Chọn bác sĩ"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <VisitFormSelect
              id="visit-mode"
              label="Hình thức"
              value={visit.mode || "Trực tiếp"}
              onValueChange={(value) =>
                updateVisit({ mode: value as Visit["mode"] })
              }
              options={VISIT_MODE_OPTIONS}
            />
            <VisitFormSelect
              id="visit-location"
              label="Địa điểm"
              value={resolveLocationValue(visit.location, locationOptions)}
              onValueChange={(value) => updateVisit({ location: value })}
              options={locationOptions}
            />
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase">
                Huyết áp
              </label>
              <input
                type="text"
                value={visit.bloodPressure || ""}
                onChange={(e) => updateVisit({ bloodPressure: e.target.value })}
                className={`${inputClassName} font-mono`}
                placeholder="120/80"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase">
                Mạch (nhịp tim)
              </label>
              <input
                type="text"
                value={visit.pulse || ""}
                onChange={(e) => updateVisit({ pulse: e.target.value })}
                className={`${inputClassName} font-mono`}
                placeholder="75"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-500 uppercase">
              Trạng thái tiến trình
            </label>
            <div className="flex flex-wrap gap-2">
              {VISIT_STATUSES.map((stat) => (
                <button
                  key={stat}
                  type="button"
                  onClick={() => updateVisit({ status: stat })}
                  className={`cursor-pointer rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                    visit.status === stat
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-205 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {stat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase">
              Triệu chứng & bệnh sử bệnh nhân
            </label>
            <textarea
              value={visit.symptoms || ""}
              onChange={(e) => updateVisit({ symptoms: e.target.value })}
              rows={8}
              className={longTextareaClassName}
              placeholder="Mô tả các triệu chứng mệt mỏi, nóng dạ dạ, nhức mỏi xương khớp..."
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="mb-2 block text-[10px] font-bold text-slate-500 uppercase">
              Mạch chẩn
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[10px] font-medium text-slate-600">
                  Mạch tả(Trái)
                </label>
                <input
                  type="text"
                  value={visit.pulseDiagnosis?.ta || ""}
                  onChange={(e) =>
                    updateVisit({
                      pulseDiagnosis: {
                        ta: e.target.value,
                        huu: visit.pulseDiagnosis?.huu || "",
                        bung: visit.pulseDiagnosis?.bung || "",
                      },
                    })
                  }
                  className="border-slate-250 mt-1 w-full rounded-md border bg-white px-2 py-1 text-xs"
                  placeholder="e.g. Tế sắc, trầm tế"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-slate-600">
                  Mạch hữu(Phải)
                </label>
                <input
                  type="text"
                  value={visit.pulseDiagnosis?.huu || ""}
                  onChange={(e) =>
                    updateVisit({
                      pulseDiagnosis: {
                        ta: visit.pulseDiagnosis?.ta || "",
                        huu: e.target.value,
                        bung: visit.pulseDiagnosis?.bung || "",
                      },
                    })
                  }
                  className="border-slate-250 mt-1 w-full rounded-md border bg-white px-2 py-1 text-xs"
                  placeholder="e.g. Tế"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-slate-600">
                  Thiệt chẩn(Nhìn lưỡi)
                </label>
                <input
                  type="text"
                  value={visit.pulseDiagnosis?.bung || ""}
                  onChange={(e) =>
                    updateVisit({
                      pulseDiagnosis: {
                        ta: visit.pulseDiagnosis?.ta || "",
                        huu: visit.pulseDiagnosis?.huu || "",
                        bung: e.target.value,
                      },
                    })
                  }
                  className="border-slate-250 mt-1 w-full rounded-md border bg-white px-2 py-1 text-xs"
                  placeholder="e.g. Xơ hóa mạch máu"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                void handleAiSuggest()
              }}
              disabled={isSuggestingAi || isSubmittingVisit}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <Sparkles className="h-4 w-4" />
              {isSuggestingAi
                ? "Đang chẩn đoán..."
                : "AI chẩn đoán và kê đơn thuốc"}
            </button>
            {aiRationale && (
              <p className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed whitespace-pre-wrap text-amber-950">
                <span className="font-semibold">Gợi ý AI: </span>
                {aiRationale}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {prescriptions.map((rx, index) => (
              <VisitPrescriptionBlock
                key={index}
                index={index}
                value={rx}
                canRemove={prescriptions.length > 1}
                onChange={(next) => updatePrescription(index, next)}
                onRemove={() => removePrescription(index)}
              />
            ))}

            <button
              type="button"
              onClick={addPrescription}
              className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              Thêm bài thuốc
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase">
              Chuẩn đoán
            </label>
            <textarea
              value={visit.labResults || ""}
              onChange={(e) => updateVisit({ labResults: e.target.value })}
              rows={3}
              className={longTextareaClassName}
              placeholder="Nhập chuẩn đoán..."
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className={cn(fieldLabelClassName, "mb-3")}>
              Chăm sóc tiếp theo
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className={fieldLabelClassName}>Lịch tái khám</label>
                <DatePickerFieldIso
                  value={followUpPlan.followUpDate}
                  onChange={(isoDate) =>
                    updateFollowUpPlan({ followUpDate: isoDate })
                  }
                  placeholder="Chọn ngày tái khám"
                  className={cn(selectTriggerClassName, "bg-white font-normal")}
                />
              </div>
              <div>
                <VisitFormSelect
                  id="follow-up-reminder"
                  label="Nhắc nhở tự động"
                  value={String(followUpPlan.reminderDaysBefore)}
                  onValueChange={(value) =>
                    updateFollowUpPlan({
                      reminderDaysBefore: Number(value),
                    })
                  }
                  options={reminderSelectOptions}
                />
                {assessmentDateIso && (
                  <p className="mt-1 text-[10px] text-slate-500">
                    Hỏi thăm: {formatIsoDateToVi(assessmentDateIso)}
                  </p>
                )}
              </div>
              <VisitFormSelect
                id="follow-up-treatment-status"
                label="Trạng thái điều trị"
                value={followUpPlan.treatmentStatus}
                onValueChange={(value) =>
                  updateFollowUpPlan({
                    treatmentStatus:
                      value as VisitFollowUpPlan["treatmentStatus"],
                  })
                }
                options={TREATMENT_OPTIONS}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-3">
            {visitSubmitError && (
              <p className="mr-auto self-center text-xs text-red-600">
                {visitSubmitError}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmittingVisit}
              className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmittingVisit}
              className="hover:bg-emerald-750 cursor-pointer rounded-lg bg-emerald-800 px-5 py-2 text-xs font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmittingVisit ? "Đang lưu..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
