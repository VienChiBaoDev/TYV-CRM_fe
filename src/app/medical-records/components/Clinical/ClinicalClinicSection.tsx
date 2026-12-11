import { INFECTION_CONTROL_ITEMS } from "@/app/medical-records/constants/clinical-intake"
import { SelectField } from "@/components/FieldCustom/SelectField"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { Field, Section, type SectionProps } from "./ClinicalFields"

/** Kiểm soát nhiễm khuẩn và phần dành cho phòng khám. */
export function ClinicalClinicSection({
  form,
  setField,
  savedCheckerName,
}: SectionProps & { savedCheckerName: string | null }) {
  const { activeClinicId } = useActiveClinic()
  const { assistantOptions, advisorOptions, doctorOptions } =
    useStaffPickerOptions(true, activeClinicId ?? undefined)
  const checkerOptions = [
    ...assistantOptions,
    ...advisorOptions,
    ...doctorOptions,
  ]
  // Người kiểm tra đã lưu có thể không còn trong danh sách của cơ sở đang chọn
  const missingSaved =
    form.checkedById &&
    !checkerOptions.some((option) => option.value === form.checkedById)

  const toggleControl = (key: string, checked: boolean) =>
    setField(
      "infectionControl",
      checked
        ? [...form.infectionControl, key]
        : form.infectionControl.filter((item) => item !== key)
    )

  return (
    <>
      <Section title="Kiểm soát nhiễm khuẩn · Tư vấn">
        <div className="space-y-1.5">
          {INFECTION_CONTROL_ITEMS.map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <Checkbox
                checked={form.infectionControl.includes(item.key)}
                onChange={(e) => toggleControl(item.key, e.target.checked)}
              />
              {item.label}
            </label>
          ))}
        </div>
      </Section>

      <Section title="Phần dành cho phòng khám" hint="Mẫu 01">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <Checkbox
            checked={form.redFlag}
            onChange={(e) => setField("redFlag", e.target.checked)}
          />
          Có dấu hiệu cờ đỏ cần báo bác sĩ ngay
        </label>
        {form.redFlag && (
          <Input
            className="mt-2"
            placeholder="Ghi rõ dấu hiệu cờ đỏ"
            value={form.redFlagNote}
            onChange={(e) => setField("redFlagNote", e.target.value)}
          />
        )}
        <Field label="Bác sĩ trợ lý kiểm tra" className="mt-3 sm:max-w-xs">
          <SelectField
            value={form.checkedById}
            onChange={(value) => setField("checkedById", value)}
            emptyLabel="— chọn —"
            options={
              missingSaved
                ? [
                    {
                      value: form.checkedById,
                      label: savedCheckerName ?? "Đã chọn",
                    },
                    ...checkerOptions,
                  ]
                : checkerOptions
            }
          />
        </Field>
      </Section>
    </>
  )
}
