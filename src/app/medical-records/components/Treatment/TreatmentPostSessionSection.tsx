import type {
  TreatmentFormInput,
  TreatmentFormValues,
} from "@/app/medical-records/schemas/treatment-form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"
import { useWatch } from "react-hook-form"
import {
  POST_SESSION_KSNK,
  POST_SESSION_REACTIONS,
} from "./treatment-action.constants"

interface TreatmentPostSessionSectionProps {
  form: UseFormReturn<TreatmentFormInput, unknown, TreatmentFormValues>
  isSubmitting: boolean
  onFinish: () => void
}

export function TreatmentPostSessionSection({
  form,
  isSubmitting,
  onFinish,
}: TreatmentPostSessionSectionProps) {
  const checklist = useWatch({ control: form.control, name: "checklist" }) ?? []
  const ksnkDone = POST_SESSION_KSNK.every((item) =>
    checklist.includes(item.key)
  )

  return (
    <>
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-emerald-900">
          Theo dõi & kết thúc
        </h3>

        <FormField
          control={form.control}
          name="reactions"
          render={({ field }) => {
            const selected = field.value ?? []
            const toggle = (key: string) => {
              if (selected.includes(key)) {
                field.onChange(selected.filter((value) => value !== key))
              } else if (key === "none") {
                field.onChange(["none"])
              } else {
                field.onChange([
                  ...selected.filter((value) => value !== "none"),
                  key,
                ])
              }
            }

            return (
              <FormItem className="gap-0">
                <p className="mb-1.5 text-xs text-slate-500">Phản ứng</p>
                <div className="flex flex-wrap gap-1.5">
                  {POST_SESSION_REACTIONS.map((item) => {
                    const active = selected.includes(item.key)
                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggle(item.key)}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs transition-colors",
                          active
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:border-emerald-400"
                        )}
                      >
                        {item.label}
                      </button>
                    )
                  })}
                </div>
                <FormMessage className="mt-1" />
              </FormItem>
            )
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="painScore"
            render={({ field }) => (
              <FormItem className="gap-0">
                <label className="block text-xs text-slate-500">
                  Điểm đau sau điều trị (0 – 10)
                  <div className="mt-1 flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={1}
                      value={field.value ?? 0}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                      className="flex-1 accent-emerald-700"
                    />
                    <span className="w-6 text-right text-xl font-bold text-slate-800 tabular-nums">
                      {field.value ?? "—"}
                    </span>
                  </div>
                </label>
                <FormMessage className="mt-1" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="rangeOfMotion"
            render={({ field }) => (
              <FormItem className="gap-0">
                <label className="block text-xs text-slate-500">
                  Tầm vận động sau điều trị
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    maxLength={500}
                    className="mt-1 h-9 bg-white"
                  />
                </label>
                <FormMessage className="mt-1" />
              </FormItem>
            )}
          />
        </div>
      </section>

      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-emerald-900">
          KSNK sau buổi (bắt buộc trước khi kết thúc)
        </h3>
        <FormField
          control={form.control}
          name="checklist"
          render={({ field }) => {
            const checkedKeys = field.value ?? []
            return (
              <div className="space-y-1.5">
                {POST_SESSION_KSNK.map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                  >
                    <Checkbox
                      checked={checkedKeys.includes(item.key)}
                      onChange={(event) =>
                        field.onChange(
                          event.target.checked
                            ? [...checkedKeys, item.key]
                            : checkedKeys.filter((key) => key !== item.key)
                        )
                      }
                    />
                    {item.label}
                  </label>
                ))}
              </div>
            )
          }}
        />
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            type="button"
            disabled={!ksnkDone || isSubmitting}
            onClick={onFinish}
            className="bg-emerald-800 text-white hover:bg-primary"
          >
            <Check className="size-4" />
            {isSubmitting ? "Đang lưu..." : "Hoàn tất trị liệu"}
          </Button>
          {!ksnkDone ? (
            <span className="text-xs text-slate-500">
              Tick đủ {POST_SESSION_KSNK.length} mục KSNK để hoàn tất
            </span>
          ) : null}
        </div>
      </section>
    </>
  )
}
