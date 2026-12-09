import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"

import { FormInput } from "@/components/FieldCustom/FormInput"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Form } from "@/components/ui/form"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"

import {
  buildFloorFormSchema,
  floorFormDefaultValues,
  type FloorFormInput,
  type FloorFormValues,
} from "../schemas/floor-form"
import type { Floor } from "../types/room"
import { mapFloorToFormValues } from "../utils/room-form"

interface FloorFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: ModalModeType
  floor: Floor | null
  /** Tầng của cùng cơ sở: kiểm tên không trùng. */
  floors: Floor[]
  /** Thứ tự gợi ý cho tầng mới (tầng cao nhất + 1). */
  nextSortOrder: number
  onSave: (values: FloorFormValues) => Promise<boolean>
}

export function FloorFormDialog({
  open,
  onOpenChange,
  mode,
  floor,
  floors,
  nextSortOrder,
  onSave,
}: FloorFormDialogProps) {
  const editingFloor = mode === MODAL_MODE.EDIT ? floor : null

  const schema = useMemo(
    () =>
      buildFloorFormSchema({
        otherNames: floors
          .filter((item) => item.id !== editingFloor?.id)
          .map((item) => item.name),
      }),
    [floors, editingFloor]
  )

  const form = useForm<FloorFormInput, unknown, FloorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: floorFormDefaultValues,
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      editingFloor
        ? mapFloorToFormValues(editingFloor)
        : {
            ...floorFormDefaultValues,
            name: `Tầng ${nextSortOrder}`,
            sortOrder: nextSortOrder,
          }
    )
  }, [open, editingFloor, nextSortOrder, form])

  const handleSave = form.handleSubmit(async (values) => {
    const isSaved = await onSave(values)
    if (isSaved) onOpenChange(false)
  })

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title={mode === MODAL_MODE.ADD ? "Thêm tầng" : "Sửa tầng"}
      onSubmit={handleSave}
      loading={form.formState.isSubmitting}
      submitText={mode === MODAL_MODE.ADD ? "Thêm mới" : "Lưu"}
    >
      <Form {...form}>
        <div className="flex flex-col gap-4">
          <FormInput
            control={form.control}
            name="name"
            label="Tên tầng"
            placeholder="VD: Tầng trệt, Tầng 1, Tầng lửng"
            required
          />
          <div className="space-y-1">
            <FormInput
              control={form.control}
              name="sortOrder"
              label="Thứ tự"
              type="number"
              required
            />
            <p className="text-xs text-muted-foreground">
              Số nhỏ là tầng thấp (0–1000). Trên sơ đồ, tầng cao nằm trên, tầng
              thấp nằm dưới.
            </p>
          </div>
        </div>
      </Form>
    </DialogCommon>
  )
}
