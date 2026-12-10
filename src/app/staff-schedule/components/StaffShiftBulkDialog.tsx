import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { useEffect, useMemo } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { Plus, Trash2 } from "lucide-react"

import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { FormDialog } from "@/components/UiCustom/FormDialog"
import { viLocale } from "@/lib/date-vi"

import {
  DEFAULT_VALUES,
  SCOPE_OPTIONS,
  SHIFT_TYPE_OPTIONS,
  WEEKDAYS,
} from "../constants/shift-styles"
import { useCreateStaffShiftBulkMutation } from "../hooks/use-staff-shift-mutations"
import {
  bulkStaffShiftFormSchema,
  type BulkFormValues,
} from "../schemas/staff-shift-form"
import { buildRanges } from "../utils/shift-position"

interface StaffShiftBulkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clinicId: string | null
  staffId: string
  anchorDate: Date
}

/** Form áp dụng một hoặc nhiều khung giờ (vd. ca sáng + chiều) cho nhiều ngày trong tuần/tháng. */
export function StaffShiftBulkDialog({
  open,
  onOpenChange,
  clinicId,
  staffId,
  anchorDate,
}: StaffShiftBulkDialogProps) {
  const form = useForm<BulkFormValues>({
    resolver: zodResolver(bulkStaffShiftFormSchema),
    defaultValues: DEFAULT_VALUES,
  })
  const mutation = useCreateStaffShiftBulkMutation()
  const slots = useFieldArray({ control: form.control, name: "slots" })

  useEffect(() => {
    if (open) form.reset(DEFAULT_VALUES)
  }, [open, form])

  const watched = useWatch({ control: form.control }) as BulkFormValues
  const ranges = useMemo(() => {
    const parsed = bulkStaffShiftFormSchema.safeParse(watched)
    return parsed.success ? buildRanges(anchorDate, parsed.data) : []
  }, [watched, anchorDate])

  const periodLabel =
    watched.scope === "month"
      ? format(anchorDate, "'tháng' MM/yyyy", { locale: viLocale })
      : "tuần đang xem"

  const onSubmit = form.handleSubmit(async (values) => {
    if (!clinicId) return
    const list = buildRanges(anchorDate, values)
    if (list.length === 0) return
    await mutation.mutateAsync({
      staffId,
      clinicId,
      type: values.type,
      note: values.note || undefined,
      ranges: list.map((r) => ({
        startAt: r.startAt.toISOString(),
        endAt: r.endAt.toISOString(),
      })),
    })
    onOpenChange(false)
  })

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Áp dụng lịch làm việc"
      description="Tạo các khung giờ (vd. ca sáng, ca chiều) cho nhiều ngày trong tuần hoặc tháng"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <span className="mr-auto text-sm text-muted-foreground">
            Sẽ tạo <strong className="text-foreground">{ranges.length}</strong>{" "}
            ca ({periodLabel}, bỏ qua ngày đã qua)
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button
            type="button"
            onClick={onSubmit}
            disabled={mutation.isPending || ranges.length === 0}
          >
            Áp dụng
          </Button>
        </div>
      }
    >
      <Form {...form}>
        <div className="space-y-4">
          <FormSelect
            control={form.control}
            name="scope"
            label="Phạm vi"
            options={SCOPE_OPTIONS}
            required
          />
          <FormField
            control={form.control}
            name="weekdays"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Các thứ áp dụng<span className="text-red-500">*</span>
                </FormLabel>
                <div className="flex flex-wrap gap-3">
                  {WEEKDAYS.map((d) => (
                    <label
                      key={d.value}
                      className="flex cursor-pointer items-center gap-1.5 text-sm"
                    >
                      <Checkbox
                        checked={field.value.includes(d.value)}
                        onChange={(e) =>
                          field.onChange(
                            e.target.checked
                              ? [...field.value, d.value]
                              : field.value.filter((v) => v !== d.value)
                          )
                        }
                      />
                      {d.label}
                    </label>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="space-y-2">
            {slots.fields.map((slot, index) => (
              <div key={slot.id} className="flex items-start gap-3">
                <FormInput
                  control={form.control}
                  name={`slots.${index}.startTime`}
                  label={`Khung ${index + 1}: bắt đầu`}
                  type="time"
                  className="flex-1"
                  required
                />
                <FormInput
                  control={form.control}
                  name={`slots.${index}.endTime`}
                  label="Kết thúc"
                  type="time"
                  className="flex-1"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="mt-6"
                  aria-label={`Xóa khung ${index + 1}`}
                  disabled={slots.fields.length === 1}
                  onClick={() => slots.remove(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                slots.append({ startTime: "18:00", endTime: "20:00" })
              }
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Thêm khung giờ
            </Button>
          </div>
          <FormSelect
            control={form.control}
            name="type"
            label="Loại ca"
            options={SHIFT_TYPE_OPTIONS}
            required
          />
          <FormTextarea control={form.control} name="note" label="Ghi chú" />
        </div>
      </Form>
    </FormDialog>
  )
}
