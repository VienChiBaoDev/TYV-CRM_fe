import { ONSET_TYPE_OPTIONS } from "@/app/medical-records/constants/clinical-intake"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { Field, Section, Segmented, type SectionProps } from "./ClinicalFields"

const PAIN_LEVELS = Array.from({ length: 11 }, (_, index) => index)

function painTone(level: number): string {
  if (level >= 8) return "border-red-500 bg-red-500 text-white hover:bg-red-500"
  if (level >= 5)
    return "border-amber-500 bg-amber-500 text-white hover:bg-amber-500"
  return "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-600"
}

export function ClinicalReasonSection({ form, setField }: SectionProps) {
  return (
    <Section title="Lý do đến khám" hint="Mẫu 01 · B">
      <Field label="Vấn đề chính muốn khám hôm nay *">
        <Textarea
          rows={2}
          value={form.reason}
          onChange={(e) => setField("reason", e.target.value)}
        />
      </Field>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Field label="Bắt đầu từ khi nào">
          <Input
            value={form.onset}
            onChange={(e) => setField("onset", e.target.value)}
          />
        </Field>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs text-slate-500">Xuất hiện</span>
          <div className="flex h-8 items-center">
            <Segmented
              options={ONSET_TYPE_OPTIONS}
              value={form.onsetType}
              onChange={(value) => setField("onsetType", value)}
            />
          </div>
        </div>
        <Field label="Vị trí khó chịu">
          <Input
            value={form.site}
            onChange={(e) => setField("site", e.target.value)}
          />
        </Field>
        <Field label="Triệu chứng khó chịu nhất" className="sm:col-span-2">
          <Input
            value={form.worstSymptom}
            onChange={(e) => setField("worstSymptom", e.target.value)}
          />
        </Field>
        <Field label="Đã khám/điều trị ở đâu, bằng cách nào">
          <Input
            value={form.previousTreatment}
            onChange={(e) => setField("previousTreatment", e.target.value)}
          />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <span className="mb-1 block text-xs text-slate-500">
            Mức đau hiện tại (0 – 10) *
          </span>
          <div className="flex flex-wrap gap-1">
            {PAIN_LEVELS.map((level) => (
              <Button
                key={level}
                type="button"
                size="icon"
                variant="outline"
                aria-pressed={form.painScale === level}
                onClick={() =>
                  setField("painScale", form.painScale === level ? null : level)
                }
                className={cn(
                  "text-xs font-semibold",
                  form.painScale === level &&
                    `${painTone(level)} hover:text-white`
                )}
              >
                {level}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-1 block text-xs text-slate-500">
            Mang theo phim, xét nghiệm, đơn cũ
          </span>
          <Segmented
            options={["Có", "Không"]}
            value={form.bringDocs}
            onChange={(value) =>
              setField("bringDocs", value as typeof form.bringDocs)
            }
          />
        </div>
      </div>
    </Section>
  )
}
