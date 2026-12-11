import { Input } from "@/components/ui/input"
import {
  computeBmi,
  sanitizeNumber,
} from "@/app/medical-records/utils/clinical-intake"
import { Field, Section, type SectionProps } from "./ClinicalFields"

type VitalKey =
  | "systolic"
  | "diastolic"
  | "pulse"
  | "temperature"
  | "spo2"
  | "weightKg"
  | "heightCm"

const VITALS: { key: VitalKey; label: string; decimal?: boolean }[] = [
  { key: "systolic", label: "HA tâm thu (mmHg) *" },
  { key: "diastolic", label: "HA tâm trương (mmHg) *" },
  { key: "pulse", label: "Mạch (lần/phút) *" },
  { key: "temperature", label: "Nhiệt độ (°C)", decimal: true },
  { key: "spo2", label: "SpO2 (%)" },
  { key: "weightKg", label: "Cân nặng (kg)", decimal: true },
  { key: "heightCm", label: "Chiều cao (cm)", decimal: true },
]

export function ClinicalVitalsSection({ form, setField }: SectionProps) {
  const bmi = computeBmi(form.weightKg, form.heightCm)

  return (
    <Section
      title="Sinh hiệu"
      hint="Huyết áp và mạch được đồng bộ sang lần khám"
    >
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {VITALS.map((vital) => (
          <Field key={vital.key} label={vital.label}>
            <Input
              inputMode={vital.decimal ? "decimal" : "numeric"}
              value={form[vital.key]}
              onChange={(e) =>
                setField(
                  vital.key,
                  sanitizeNumber(e.target.value, vital.decimal)
                )
              }
            />
          </Field>
        ))}
        <Field label="BMI (tự tính)">
          <div className="flex h-8 items-center text-sm font-semibold text-foreground">
            {bmi ?? "—"}
          </div>
        </Field>
      </div>
    </Section>
  )
}
