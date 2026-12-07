import { CONTROL_CLASS, Section, type SectionProps } from "./ClinicalFields"

export function ClinicalRedFlagSection({ form, setField }: SectionProps) {
  return (
    <Section title="Cờ đỏ (phần dành cho phòng khám)">
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.redFlag}
          onChange={(e) => setField("redFlag", e.target.checked)}
        />
        Có dấu hiệu cờ đỏ cần báo bác sĩ ngay
      </label>
      {form.redFlag && (
        <input
          className={`${CONTROL_CLASS} mt-2`}
          placeholder="Ghi rõ dấu hiệu cờ đỏ"
          value={form.redFlagNote}
          onChange={(e) => setField("redFlagNote", e.target.value)}
        />
      )}
    </Section>
  )
}
