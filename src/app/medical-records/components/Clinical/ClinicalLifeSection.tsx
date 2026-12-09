import { LIFE_GROUPS } from "@/app/medical-records/constants/clinical-intake"
import { sanitizeNumber } from "./clinical-form"
import {
  ChipGroup,
  CONTROL_CLASS,
  Field,
  Section,
  type SectionProps,
} from "./ClinicalFields"

export function ClinicalLifeSection({
  form,
  setField,
  isFemale,
}: SectionProps & { isFemale: boolean }) {
  const groups = LIFE_GROUPS.filter((group) => !group.femaleOnly || isFemale)

  return (
    <Section title="Sinh hoạt hằng ngày" hint="Mẫu 01 · D">
      <div className="space-y-3">
        {groups.map((group) => (
          <div
            key={group.key}
            className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4"
          >
            <span className="w-32 shrink-0 pt-1 text-xs font-medium text-slate-500">
              {group.label}
            </span>
            <ChipGroup
              options={group.options}
              value={form.lifeChips[group.key] ?? []}
              onChange={(next) =>
                setField("lifeChips", { ...form.lifeChips, [group.key]: next })
              }
            />
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:max-w-md">
        <Field label="Tiểu đêm (lần)">
          <input
            className={CONTROL_CLASS}
            inputMode="numeric"
            value={form.nocturia}
            onChange={(e) =>
              setField("nocturia", sanitizeNumber(e.target.value))
            }
          />
        </Field>
        {isFemale && (
          <>
            <Field label="Chu kỳ kinh (ngày)">
              <input
                className={CONTROL_CLASS}
                inputMode="numeric"
                value={form.cycle}
                onChange={(e) =>
                  setField("cycle", sanitizeNumber(e.target.value))
                }
              />
            </Field>
            <Field label="Tiền sử sản khoa (PARA)" className="col-span-2">
              <input
                className={CONTROL_CLASS}
                value={form.obstetricHistory}
                onChange={(e) => setField("obstetricHistory", e.target.value)}
              />
            </Field>
          </>
        )}
      </div>
    </Section>
  )
}
