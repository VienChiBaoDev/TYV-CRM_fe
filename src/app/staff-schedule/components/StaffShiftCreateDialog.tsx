import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { addMinutes, format } from "date-fns"

import { FormDialog } from "@/components/UiCustom/FormDialog"
import { FormDate } from "@/components/FieldCustom/FormDate"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  DEFAULT_APPOINTMENT_DURATION_MINUTES,
} from "@/app/appointments/constants/calendar"

import { DEFAULT_SLOTS, SHIFT_TYPE_OPTIONS } from "../constants/shift-styles"
import { useCreateStaffShiftBulkMutation } from "../hooks/use-staff-shift-mutations"
import {
  dayStaffShiftFormSchema,
  type DayStaffShiftFormValues,
} from "../schemas/staff-shift-form"
import type { StaffShiftDialogContext } from "./StaffShiftDialog"
import { ShiftSlotsField } from "./ShiftSlotsField"

const hhmm = (hour: number) => `${String(hour).padStart(2, "0")}:00`

/** Bấm ô lưới → 1 khung từ giờ đó; nút "Thêm ca" → ca sáng + chiều; "Nghỉ" → cả ngày. */
function buildDefaultValues(
  context: StaffShiftDialogContext | null
): DayStaffShiftFormValues {
  const day = context?.day ?? new Date()
  const date = format(day, "yyyy-MM-dd")

  if (context?.presetType === "OFF") {
    return {
      date,
      type: "OFF",
      slots: [{ startTime: hhmm(DAY_START_HOUR), endTime: hhmm(DAY_END_HOUR) }],
      note: "",
    }
  }

  if (context?.hour != null) {
    const start = new Date(day)
    start.setHours(context.hour, context.minute ?? 0, 0, 0)
    const end = addMinutes(start, DEFAULT_APPOINTMENT_DURATION_MINUTES)
    return {
      date,
      type: "WORK",
      slots: [{ startTime: format(start, "HH:mm"), endTime: format(end, "HH:mm") }],
      note: "",
    }
  }

  return { date, type: "WORK", slots: DEFAULT_SLOTS, note: "" }
}

interface StaffShiftCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clinicId: string | null
  context: StaffShiftDialogContext | null
}

/** Tạo ca cho một ngày, chia được nhiều khung giờ (vd. ca sáng + chiều). */
export function StaffShiftCreateDialog({
  open,
  onOpenChange,
  clinicId,
  context,
}: StaffShiftCreateDialogProps) {
  const form = useForm<DayStaffShiftFormValues>({
    resolver: zodResolver(dayStaffShiftFormSchema),
    defaultValues: buildDefaultValues(context),
  })
  const mutation = useCreateStaffShiftBulkMutation()

  useEffect(() => {
    if (open) form.reset(buildDefaultValues(context))
  }, [open, context, form])

  const onSubmit = form.handleSubmit(async (values) => {
    if (!context || !clinicId) return
    await mutation.mutateAsync({
      staffId: context.staffId,
      clinicId,
      type: values.type,
      note: values.note || undefined,
      ranges: values.slots.map((slot) => ({
        startAt: new Date(`${values.date}T${slot.startTime}`).toISOString(),
        endAt: new Date(`${values.date}T${slot.endTime}`).toISOString(),
      })),
    })
    onOpenChange(false)
  })

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Thêm ca làm"
      description="Tạo ca làm cho nhân viên, chia được nhiều khung giờ trong ngày"
      footer={
        <div className="flex w-full flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button type="button" onClick={onSubmit} disabled={mutation.isPending}>
            Tạo ca
          </Button>
        </div>
      }
    >
      <Form {...form}>
        <div className="space-y-4">
          <FormSelect
            control={form.control}
            name="type"
            label="Loại ca"
            options={SHIFT_TYPE_OPTIONS}
            required
          />
          <FormDate control={form.control} name="date" label="Ngày" required />
          <ShiftSlotsField />
          <FormTextarea control={form.control} name="note" label="Ghi chú" />
        </div>
      </Form>
    </FormDialog>
  )
}
