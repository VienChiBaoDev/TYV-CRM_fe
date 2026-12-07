import {
  PREGNANCY_OPTIONS,
  SAFETY_ANSWERS,
  SAFETY_QUESTIONS,
} from "@/app/medical-records/constants/clinical-intake"
import {
  CONTROL_CLASS,
  Field,
  Section,
  Segmented,
  type SectionProps,
} from "./ClinicalFields"

export function ClinicalSafetySection({ form, setField }: SectionProps) {
  return (
    <Section title="An toàn trước thủ thuật" hint="Mẫu 01 · C">
      <ul className="divide-y divide-slate-100">
        {SAFETY_QUESTIONS.map((question) => (
          <li key={question.key} className="py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 flex-1 text-sm text-slate-700">
                {question.label}
              </span>
              <Segmented
                tone="safety"
                options={SAFETY_ANSWERS}
                value={form.safety[question.key] ?? ""}
                onChange={(value) => {
                  const next = { ...form.safety }
                  if (value) next[question.key] = value
                  else delete next[question.key]
                  setField("safety", next)
                }}
              />
            </div>
            {question.key === "khac" && form.safety.khac === "Có" && (
              <input
                className={`${CONTROL_CLASS} mt-2`}
                placeholder="Ghi rõ bệnh"
                value={form.safetyNote}
                onChange={(e) => setField("safetyNote", e.target.value)}
              />
            )}
          </li>
        ))}
      </ul>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {/* Không dùng Field: hai ô chung một <label> thì bấm chữ "Không dị ứng" không tick được */}
        <div className="flex min-w-0 flex-col gap-1">
          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs text-slate-500">
              Dị ứng (thuốc, cồn, kim loại, băng dính, thảo dược…)
            </span>
            <input
              className={CONTROL_CLASS}
              placeholder="Để trống nếu không"
              value={form.allergy}
              disabled={form.noAllergy}
              onChange={(e) => setField("allergy", e.target.value)}
            />
          </label>
          <label className="mt-1 flex w-fit items-center gap-1.5 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={form.noAllergy}
              onChange={(e) => {
                setField("noAllergy", e.target.checked)
                if (e.target.checked) setField("allergy", "")
              }}
            />
            Không dị ứng
          </label>
        </div>
        <Field label="Thai kỳ / cho con bú">
          <select
            className={CONTROL_CLASS}
            value={form.pregnancyStatus}
            onChange={(e) => setField("pregnancyStatus", e.target.value)}
          >
            <option value="">Chưa hỏi</option>
            {PREGNANCY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {(form.pregnancyStatus === "Đang mang thai" ||
            form.pregnancyStatus === "Nghi ngờ có thai") && (
            <input
              className={`${CONTROL_CLASS} mt-1`}
              placeholder="Số tuần thai (nếu có)"
              inputMode="numeric"
              value={form.pregnancyWeek}
              onChange={(e) =>
                setField("pregnancyWeek", e.target.value.replace(/\D/g, ""))
              }
            />
          )}
        </Field>
        <Field label="Thuốc, thực phẩm chức năng đang dùng">
          <input
            className={CONTROL_CLASS}
            value={form.medications}
            onChange={(e) => setField("medications", e.target.value)}
          />
        </Field>
        <Field label="Tiền sử khác / phẫu thuật">
          <input
            className={CONTROL_CLASS}
            value={form.otherHistory}
            onChange={(e) => setField("otherHistory", e.target.value)}
          />
        </Field>
        <Field label="Thuốc lá / rượu bia">
          <input
            className={CONTROL_CLASS}
            value={form.habits}
            onChange={(e) => setField("habits", e.target.value)}
          />
        </Field>
        <Field label="Tiền sử gia đình">
          <input
            className={CONTROL_CLASS}
            value={form.familyHistory}
            onChange={(e) => setField("familyHistory", e.target.value)}
          />
        </Field>
      </div>
    </Section>
  )
}
