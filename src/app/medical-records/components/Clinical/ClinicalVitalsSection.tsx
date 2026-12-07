import { SPINE_FIELDS } from "@/app/medical-records/constants/clinical-intake"
import { computeBmi, sanitizeNumber } from "./clinical-form"
import {
  CONTROL_CLASS,
  Field,
  Section,
  type SectionProps,
} from "./ClinicalFields"

type VitalKey =
  | "systolic"
  | "diastolic"
  | "pulse"
  | "temperature"
  | "spo2"
  | "weightKg"
  | "heightCm"

const VITALS: { key: VitalKey; label: string; decimal?: boolean }[] = [
  { key: "systolic", label: "HA tâm thu (mmHg)" },
  { key: "diastolic", label: "HA tâm trương (mmHg)" },
  { key: "pulse", label: "Mạch (lần/phút)" },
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
            <input
              className={CONTROL_CLASS}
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
          <div className="flex h-9 items-center text-sm font-semibold text-slate-700">
            {bmi ?? "—"}
          </div>
        </Field>
      </div>

      <details className="mt-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2">
        <summary className="cursor-pointer text-xs font-medium text-slate-600">
          Chỉ số máy đo cột sống (nhập tay)
        </summary>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Field label="Máy / lần đo" className="col-span-2 sm:col-span-1">
            <input
              className={CONTROL_CLASS}
              value={form.spine.device ?? ""}
              onChange={(e) =>
                setField("spine", { ...form.spine, device: e.target.value })
              }
            />
          </Field>
          {SPINE_FIELDS.map((item) => (
            <Field key={item.key} label={item.label}>
              <input
                className={CONTROL_CLASS}
                inputMode="decimal"
                value={form.spine[item.key] ?? ""}
                onChange={(e) =>
                  setField("spine", {
                    ...form.spine,
                    [item.key]: sanitizeNumber(e.target.value, true),
                  })
                }
              />
            </Field>
          ))}
          <Field label="Ghi chú" className="col-span-2 sm:col-span-4">
            <input
              className={CONTROL_CLASS}
              value={form.spine.note ?? ""}
              onChange={(e) =>
                setField("spine", { ...form.spine, note: e.target.value })
              }
            />
          </Field>
        </div>
      </details>
    </Section>
  )
}
