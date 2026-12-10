import { SPINE_FIELDS } from "@/app/medical-records/constants/clinical-intake"
import { Input } from "@/components/ui/input"
import { sanitizeNumber } from "@/app/medical-records/utils/clinical-intake"
import { Field, Section, type SectionProps } from "./ClinicalFields"

export function ClinicalSpineSection({ form, setField }: SectionProps) {
  const setSpine = (key: string, value: string) =>
    setField("spine", { ...form.spine, [key]: value })

  return (
    <Section title="Chỉ số máy đo cột sống (nhập tay)">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Field label="Máy / lần đo">
          <Input
            value={form.spine.device ?? ""}
            onChange={(e) => setSpine("device", e.target.value)}
          />
        </Field>
        {SPINE_FIELDS.map((item) => (
          <Field key={item.key} label={item.label}>
            <Input
              inputMode="decimal"
              value={form.spine[item.key] ?? ""}
              onChange={(e) =>
                setSpine(item.key, sanitizeNumber(e.target.value, true))
              }
            />
          </Field>
        ))}
        <Field label="Ghi chú" className="col-span-2 sm:col-span-4">
          <Input
            value={form.spine.note ?? ""}
            onChange={(e) => setSpine("note", e.target.value)}
          />
        </Field>
      </div>
    </Section>
  )
}
