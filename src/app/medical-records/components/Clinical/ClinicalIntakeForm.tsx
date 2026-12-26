import { useMemo, useState } from "react"
import { toast } from "sonner"

import {
  useMarkVisitReadyMutation,
  useSaveVisitIntakeMutation,
} from "@/app/medical-records/hooks/use-visit-intake-mutations"
import {
  formToPayload,
  intakeToForm,
} from "@/app/medical-records/mappers/map-visit-intake-form"
import type { ClinicalFormState } from "@/app/medical-records/schemas/clinical-intake-form"
import type { VisitIntake } from "@/app/medical-records/services/visit-intake-api"
import { buildClinicalAlerts } from "@/app/medical-records/utils/clinical-intake"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { ClinicalAlerts } from "./ClinicalAlerts"
import { ClinicalClinicSection } from "./ClinicalClinicSection"
import type { SetClinicalField } from "./ClinicalFields"
import { ClinicalJourney } from "./ClinicalJourney"
import { ClinicalLifeSection } from "./ClinicalLifeSection"
import { ClinicalReasonSection } from "./ClinicalReasonSection"
import { ClinicalSafetySection } from "./ClinicalSafetySection"
import { ClinicalSpineSection } from "./ClinicalSpineSection"
import { ClinicalVitalsSection } from "./ClinicalVitalsSection"
import { ClinicalWishSection } from "./ClinicalWishSection"

interface ClinicalIntakeFormProps {
  patientId: string
  /** null: phiếu vừa bấm thêm, chưa lưu lần nào */
  intake: VisitIntake | null
  patient: { age: number; isFemale: boolean }
  canEdit: boolean
  onCreated: (intake: VisitIntake) => void
}

const serialize = (form: ClinicalFormState) => JSON.stringify(form)
/** Phiếu lâm sàng của khách: bác sĩ chủ động thêm, không tự sinh theo lần khám. */
export function ClinicalIntakeForm({
  patientId,
  intake,
  patient,
  canEdit,
  onCreated,
}: ClinicalIntakeFormProps) {
  const [form, setForm] = useState<ClinicalFormState>(() =>
    intakeToForm(intake)
  )
  const [baseline, setBaseline] = useState(() =>
    serialize(intakeToForm(intake))
  )
  const saveMutation = useSaveVisitIntakeMutation(patientId, intake?.id ?? null)
  const readyMutation = useMarkVisitReadyMutation(patientId)

  const setField: SetClinicalField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const alerts = useMemo(
    () => buildClinicalAlerts(form, patient),
    [form, patient]
  )
  const dirty = serialize(form) !== baseline

  const hasDanger = alerts.some((alert) => alert.level === "danger")
  const busy = saveMutation.isPending || readyMutation.isPending

  const save = async (): Promise<VisitIntake | null> => {
    try {
      const saved = await saveMutation.mutateAsync(formToPayload(form))
      const savedForm = intakeToForm(saved)
      setForm(savedForm)
      setBaseline(serialize(savedForm))
      if (!intake) onCreated(saved)
      return saved
    } catch {
      // Lỗi đã được toast trong mutation.
      return null
    }
  }

  const handleSave = async () => {
    if (await save()) toast.success("Đã lưu phiếu lâm sàng")
  }

  // Lưu trước rồi mới chuyển khám, để BE kiểm tra đúng dữ liệu đang thấy
  const handleReady = async () => {
    const target = dirty || !intake ? await save() : intake
    if (target) readyMutation.mutate(target.id)
  }

  const sectionProps = { form, setField }
  const status = !canEdit
    ? "Bạn không có quyền sửa phiếu lâm sàng (cần quyền Thêm / sửa phiếu lâm sàng)"
    : dirty
      ? "Có thay đổi chưa lưu"
      : intake?.readyAt
        ? `Sẵn sàng khám từ ${new Date(intake.readyAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}${intake.readyByName ? ` · ${intake.readyByName}` : ""}`
        : intake
          ? "Đã lưu"
          : "Phiếu mới, chưa lưu"

  return (
    <div className="space-y-2">
      <ClinicalAlerts alerts={alerts} />

      {/* fieldset disabled khóa toàn bộ ô nhập khi chỉ được xem */}
      <fieldset disabled={!canEdit} className="min-w-0 space-y-2">
        <ClinicalReasonSection {...sectionProps} />
        <ClinicalSafetySection {...sectionProps} />
        <ClinicalLifeSection {...sectionProps} isFemale={patient.isFemale} />
        <ClinicalWishSection {...sectionProps} />
        <ClinicalVitalsSection {...sectionProps} />
        <ClinicalSpineSection {...sectionProps} />
        <ClinicalClinicSection
          {...sectionProps}
          savedCheckerName={intake?.checkedByName ?? null}
        />
      </fieldset>

      <div className="sticky bottom-0 z-10 -mx-1 space-y-2 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur">
        <Label
          className={cn(
            hasDanger ? "text-red-700" : "font-normal text-muted-foreground"
          )}
        >
          <Checkbox
            disabled={!canEdit}
            checked={form.alertAcknowledged}
            onChange={(e) => setField("alertAcknowledged", e.target.checked)}
          />
          Đã báo trực tiếp bác sĩ về cảnh báo đỏ (nếu có)
        </Label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{status}</span>
          {canEdit && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSave}
                disabled={!dirty || busy}
                size="lg"
                className="px-5 text-xs font-bold"
              >
                {saveMutation.isPending ? "Đang lưu..." : "Lưu"}
              </Button>
              <Button
                onClick={handleReady}
                disabled={busy || (!dirty && Boolean(intake?.readyAt))}
                size="lg"
                className="px-5 text-xs font-bold"
              >
                ✓ Sẵn sàng – báo bác sĩ
              </Button>
            </div>
          )}
        </div>
      </div>

      {intake && <ClinicalJourney patientId={patientId} intakeId={intake.id} />}
    </div>
  )
}
