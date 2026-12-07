import { formatIsoDateToVi } from "@/app/medical-records/constants/visit-form"
import { type VisitFollowUpPlan } from "@/app/medical-records/interfaces/types"
import { DatePickerFieldIso } from "@/components/FieldCustom/DatePickerField"
import { cn } from "@/lib/utils"
import {
  fieldLabelClassName,
  selectTriggerClassName,
  TREATMENT_OPTIONS,
} from "./visit-form-config"
import { VisitFormSelect } from "./VisitFormSelect"

interface Props {
  followUpPlan: VisitFollowUpPlan
  assessmentDateIso: string | null
  reminderSelectOptions: readonly { value: string; label: string }[]
  updateFollowUpPlan: (patch: Partial<VisitFollowUpPlan>) => void
}

export function VisitFollowUpSection({
  followUpPlan,
  assessmentDateIso,
  reminderSelectOptions,
  updateFollowUpPlan,
}: Props) {
  return (
    <>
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
                treatmentStatus: value as VisitFollowUpPlan["treatmentStatus"],
              })
            }
            options={TREATMENT_OPTIONS}
          />
        </div>
      </div>
    </>
  )
}
