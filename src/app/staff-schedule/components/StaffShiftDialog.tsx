import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { FormDialog } from "@/components/UiCustom/FormDialog"
import { FormAppointmentTimeRange } from "@/components/FieldCustom/FormAppointmentTimeRange"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"

import { DEFAULT_APPOINTMENT_DURATION_MINUTES } from "@/app/appointments/constants/calendar"

import {
  staffShiftFormSchema,
  type StaffShiftFormValues,
} from "../schemas/staff-shift-form"

import {
  useDeleteStaffShiftMutation,
  useUpdateStaffShiftMutation,
} from "../hooks/use-staff-shift-mutations"

import type { StaffShift, StaffShiftType } from "../services/staffShiftService"

import { SHIFT_TYPE_OPTIONS } from "../constants/shift-styles"
import { StaffShiftCreateDialog } from "./StaffShiftCreateDialog"

export interface StaffShiftDialogContext {
  mode: "create" | "edit"
  staffId: string
  day?: Date
  hour?: number
  minute?: number
  presetType?: StaffShiftType
  shift?: StaffShift
}

interface StaffShiftDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clinicId: string | null
  context: StaffShiftDialogContext | null
}

function toFormDatetime(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function buildDefaultValues(shift?: StaffShift): StaffShiftFormValues {
  if (!shift) return { type: "WORK", startAt: "", endAt: "", note: "" }
  return {
    type: shift.type,
    startAt: toFormDatetime(shift.startAt),
    endAt: toFormDatetime(shift.endAt),
    note: shift.note ?? "",
  }
}

/** Tạo ca (nhiều khung giờ) hoặc sửa một ca có sẵn. */
export function StaffShiftDialog(props: StaffShiftDialogProps) {
  return props.context?.mode === "edit" ? (
    <StaffShiftEditDialog {...props} />
  ) : (
    <StaffShiftCreateDialog {...props} />
  )
}

function StaffShiftEditDialog({
  open,
  onOpenChange,
  clinicId,
  context,
}: StaffShiftDialogProps) {
  const shift = context?.shift
  const form = useForm<StaffShiftFormValues>({
    resolver: zodResolver(staffShiftFormSchema),
    defaultValues: buildDefaultValues(shift),
  })

  const updateMutation = useUpdateStaffShiftMutation()
  const deleteMutation = useDeleteStaffShiftMutation()
  const isPending = updateMutation.isPending || deleteMutation.isPending

  useEffect(() => {
    if (open) form.reset(buildDefaultValues(shift))
  }, [open, shift, form])

  const onSubmit = form.handleSubmit(async (values) => {
    if (!shift || !clinicId) return
    await updateMutation.mutateAsync({
      id: shift.id,
      payload: {
        type: values.type,
        startAt: new Date(values.startAt).toISOString(),
        endAt: new Date(values.endAt).toISOString(),
        note: values.note || undefined,
        clinicId,
      },
    })
    onOpenChange(false)
  })

  const handleDelete = async () => {
    if (!shift) return
    await deleteMutation.mutateAsync(shift.id)
    onOpenChange(false)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Sửa ca làm"
      description="Cập nhật khung giờ làm việc"
      footer={
        <div className="flex w-full flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            Xóa ca
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Hủy
          </Button>
          <Button type="button" onClick={onSubmit} disabled={isPending}>
            Lưu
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
          <FormAppointmentTimeRange
            control={form.control}
            startName="startAt"
            endName="endAt"
            label="Thời gian"
            required
            defaultDurationMinutes={DEFAULT_APPOINTMENT_DURATION_MINUTES}
          />
          <FormTextarea control={form.control} name="note" label="Ghi chú" />
        </div>
      </Form>
    </FormDialog>
  )
}
