import { TIME_PREFERENCES } from "@/app/medical-records/constants/clinical-intake"
import {
  ChipGroup,
  CONTROL_CLASS,
  Field,
  Section,
  type SectionProps,
} from "./ClinicalFields"

export function ClinicalWishSection({ form, setField }: SectionProps) {
  return (
    <Section title="Mong muốn của người bệnh" hint="Mẫu 01 · E">
      <Field label="Điều mong cải thiện nhất sau điều trị">
        <input
          className={CONTROL_CLASS}
          maxLength={500}
          value={form.goal}
          onChange={(e) => setField("goal", e.target.value)}
        />
      </Field>
      <div className="mt-3">
        <span className="mb-1.5 block text-xs text-slate-500">
          Thời gian thuận tiện
        </span>
        <ChipGroup
          options={TIME_PREFERENCES}
          value={form.timePreference}
          onChange={(next) => setField("timePreference", next)}
        />
      </div>
    </Section>
  )
}
