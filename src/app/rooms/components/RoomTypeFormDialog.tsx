import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"

import { FormCheckbox } from "@/components/FieldCustom/FormCheckbox"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import {
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"

import {
  buildRoomTypeFormSchema,
  roomTypeFormDefaultValues,
  type RoomTypeFormInput,
  type RoomTypeFormValues,
} from "../schemas/room-type-form"
import type { RoomType } from "../types/room"
import { mapRoomTypeToFormValues } from "../utils/room-form"
import { DrawStylePicker } from "./DrawStylePicker"
import { SeatModePicker } from "./SeatModePicker"

interface RoomTypeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: ModalModeType
  roomType: RoomType | null
  /** Mọi loại phòng: kiểm tên không trùng. */
  roomTypes: RoomType[]
  onSave: (values: RoomTypeFormValues) => Promise<boolean>
}

export function RoomTypeFormDialog({
  open,
  onOpenChange,
  mode,
  roomType,
  roomTypes,
  onSave,
}: RoomTypeFormDialogProps) {
  const editingType = mode === MODAL_MODE.EDIT ? roomType : null

  const schema = useMemo(
    () =>
      buildRoomTypeFormSchema({
        otherNames: roomTypes
          .filter((item) => item.id !== editingType?.id)
          .map((item) => item.name),
      }),
    [roomTypes, editingType]
  )

  const form = useForm<RoomTypeFormInput, unknown, RoomTypeFormValues>({
    resolver: zodResolver(schema),
    defaultValues: roomTypeFormDefaultValues,
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      editingType
        ? mapRoomTypeToFormValues(editingType)
        : roomTypeFormDefaultValues
    )
  }, [open, editingType, form])

  // Đổi cách tính khi đã có phòng dùng loại này sẽ làm sai giường/sức chứa của các phòng đó.
  const roomCount = editingType?.roomCount ?? 0
  const hasBedsLocked = roomCount > 0

  const handleSave = form.handleSubmit(async (values) => {
    const isSaved = await onSave(values)
    if (isSaved) onOpenChange(false)
  })

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title={mode === MODAL_MODE.ADD ? "Thêm loại phòng" : "Sửa loại phòng"}
      onSubmit={handleSave}
      loading={form.formState.isSubmitting}
      submitText={mode === MODAL_MODE.ADD ? "Thêm mới" : "Lưu"}
      contentClassName="sm:max-w-xl"
    >
      <Form {...form}>
        <div className="flex flex-col gap-4">
          <FormInput
            control={form.control}
            name="name"
            label="Tên loại phòng"
            placeholder="VD: Phòng khám, Phòng nghỉ"
            required
          />
          <FormField
            control={form.control}
            name="hasBeds"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cách tính chỗ</FormLabel>
                <SeatModePicker
                  hasBeds={field.value}
                  disabled={hasBedsLocked}
                  onChange={field.onChange}
                />
                {hasBedsLocked ? (
                  <FormDescription>
                    Đang có {roomCount} phòng dùng loại này nên không đổi được
                    cách tính.
                  </FormDescription>
                ) : null}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="drawStyle"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hình vẽ trên sơ đồ</FormLabel>
                <DrawStylePicker
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormCheckbox
            control={form.control}
            name="forAppointments"
            label="Dùng khi đặt lịch và tiếp nhận"
          />
        </div>
      </Form>
    </DialogCommon>
  )
}
