import { useMemo, useState } from "react"

import type { VisitIntake } from "@/app/medical-records/services/visit-intake-api"
import { Button } from "@/components/ui/button"
import {
  buildClinicalAlerts,
  formToPayload,
  intakeToForm,
  type ClinicalFormState,
} from "./clinical-form"
import { ClinicalAlerts } from "./ClinicalAlerts"
import type { SetClinicalField } from "./ClinicalFields"
import { ClinicalLifeSection } from "./ClinicalLifeSection"
import { ClinicalReasonSection } from "./ClinicalReasonSection"
import { ClinicalRedFlagSection } from "./ClinicalRedFlagSection"
import { ClinicalSafetySection } from "./ClinicalSafetySection"
import { ClinicalVitalsSection } from "./ClinicalVitalsSection"
import { useSaveVisitIntakeMutation } from "./use-clinical-intake-mutation"

interface ClinicalIntakeFormProps {
  patientId: string
  visitId: string
  intake: VisitIntake | null
  patient: { age: number; isFemale: boolean }
  canEdit: boolean
}

const serialize = (form: ClinicalFormState) => JSON.stringify(form)

export function ClinicalIntakeForm({
  patientId,
  visitId,
  intake,
  patient,
  canEdit,
}: ClinicalIntakeFormProps) {
  const [form, setForm] = useState<ClinicalFormState>(() =>
    intakeToForm(intake)
  )
  const [baseline, setBaseline] = useState(() =>
    serialize(intakeToForm(intake))
  )
  const saveMutation = useSaveVisitIntakeMutation(patientId, visitId)

  const setField: SetClinicalField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const alerts = useMemo(
    () => buildClinicalAlerts(form, patient),
    [form, patient]
  )
  const dirty = serialize(form) !== baseline

  const handleSave = async () => {
    try {
      const saved = await saveMutation.mutateAsync(formToPayload(form))
      const savedForm = intakeToForm(saved)
      setForm(savedForm)
      setBaseline(serialize(savedForm))
    } catch {
      // Lỗi đã được toast trong mutation.
    }
  }

  const sectionProps = { form, setField }

  return (
    <div className="space-y-2">
      <ClinicalAlerts alerts={alerts} />

      {/* fieldset disabled khóa toàn bộ ô nhập khi chỉ được xem */}
      <fieldset disabled={!canEdit} className="min-w-0 space-y-2">
        <ClinicalVitalsSection {...sectionProps} />
        <ClinicalReasonSection {...sectionProps} />
        <ClinicalSafetySection {...sectionProps} />
        <ClinicalLifeSection {...sectionProps} isFemale={patient.isFemale} />
        <ClinicalRedFlagSection {...sectionProps} />
      </fieldset>

      <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur">
        <span className="text-xs text-slate-500">
          {!canEdit
            ? "Bạn chỉ có quyền xem phiếu lâm sàng"
            : dirty
              ? "Có thay đổi chưa lưu"
              : intake
                ? "Đã lưu"
                : "Chưa có phiếu cho lần khám này"}
        </span>
        {canEdit && (
          <Button
            onClick={handleSave}
            disabled={!dirty || saveMutation.isPending}
            className="h-9 px-5 text-xs font-bold"
          >
            {saveMutation.isPending ? "Đang lưu..." : "Lưu phiếu lâm sàng"}
          </Button>
        )}
      </div>
    </div>
  )
}
