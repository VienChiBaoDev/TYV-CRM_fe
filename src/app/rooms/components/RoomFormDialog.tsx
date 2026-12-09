import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import { FormCheckbox } from "@/components/FieldCustom/FormCheckbox"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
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
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"

import {
  NO_FLOOR_VALUE,
  NO_ROOM_DOCTOR_VALUE,
  ROOM_DRAW_STYLE_LABEL,
} from "../constants/room"
import {
  buildRoomFormSchema,
  roomFormDefaultValues,
  type RoomFormInput,
  type RoomFormValues,
} from "../schemas/room-form"
import type { Floor, Room, RoomType } from "../types/room"
import { mapRoomToFormValues, suggestBedName } from "../utils/room-form"
import { DrawStylePicker } from "./DrawStylePicker"
import { RoomBedsField } from "./RoomBedsField"

interface RoomFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: ModalModeType
  room: Room | null
  /** Phòng cùng cơ sở: kiểm tên không trùng. */
  rooms: Room[]
  roomTypes: RoomType[]
  floors: Floor[]
  clinicId: string | null
  onSave: (values: RoomFormValues) => Promise<boolean>
}

export function RoomFormDialog({
  open,
  onOpenChange,
  mode,
  room,
  rooms,
  roomTypes,
  floors,
  clinicId,
  onSave,
}: RoomFormDialogProps) {
  const editingRoom = mode === MODAL_MODE.EDIT ? room : null
  // Phòng đang có người: không giảm sức chứa dưới số người, không ngừng sử dụng (BE cũng chặn).
  const occupiedCount = editingRoom?.occupiedCount ?? 0

  const schema = useMemo(
    () =>
      buildRoomFormSchema({
        otherRoomNames: rooms
          .filter((item) => item.id !== editingRoom?.id)
          .map((item) => item.name),
        occupiedCount,
      }),
    [rooms, editingRoom, occupiedCount]
  )

  const form = useForm<RoomFormInput, unknown, RoomFormValues>({
    resolver: zodResolver(schema),
    defaultValues: roomFormDefaultValues,
  })
  const hasBeds = useWatch({ control: form.control, name: "hasBeds" })
  const roomTypeId = useWatch({ control: form.control, name: "roomTypeId" })
  const drawStyle = useWatch({ control: form.control, name: "drawStyle" })
  const { doctorOptions } = useStaffPickerOptions(open, clinicId ?? undefined)

  useEffect(() => {
    if (!open) return
    form.reset(
      editingRoom ? mapRoomToFormValues(editingRoom) : roomFormDefaultValues
    )
  }, [open, editingRoom, form])

  // Phòng đang có người chỉ đổi được sang loại cùng cách tính.
  const roomTypeOptions = useMemo(
    () =>
      roomTypes
        .filter(
          (roomType) =>
            occupiedCount === 0 ||
            roomType.hasBeds === editingRoom?.roomType.hasBeds
        )
        .map((roomType) => ({ value: roomType.id, label: roomType.name })),
    [roomTypes, occupiedCount, editingRoom]
  )

  const doctorSelectOptions = useMemo(
    () => [
      { value: NO_ROOM_DOCTOR_VALUE, label: "Không có" },
      ...doctorOptions,
    ],
    [doctorOptions]
  )

  const floorSelectOptions = useMemo(
    () => [
      { value: NO_FLOOR_VALUE, label: "Chưa xếp tầng" },
      ...floors.map((floor) => ({ value: floor.id, label: floor.name })),
    ],
    [floors]
  )

  const selectedType = roomTypes.find((roomType) => roomType.id === roomTypeId)
  const drawStyleHint = selectedType
    ? drawStyle === selectedType.drawStyle
      ? `Đang theo loại "${selectedType.name}" (${ROOM_DRAW_STYLE_LABEL[selectedType.drawStyle]}). Chọn hình khác nếu phòng này bố trí khác.`
      : `Khác mặc định của loại "${selectedType.name}" (${ROOM_DRAW_STYLE_LABEL[selectedType.drawStyle]}): chỉ áp cho phòng này.`
    : "Chọn loại phòng trước: hình vẽ tự lấy theo loại, đổi được cho riêng phòng này."

  const handleRoomTypeChange = (nextRoomTypeId: string) => {
    const nextType = roomTypes.find(
      (roomType) => roomType.id === nextRoomTypeId
    )
    if (!nextType) return
    // Sau lần lưu đầu tiên thì kiểm lại ngay (đổi cách tính làm đổi luật sức chứa/giường).
    const options = {
      shouldDirty: true,
      shouldValidate: form.formState.isSubmitted,
    }
    form.setValue("hasBeds", nextType.hasBeds, options)
    form.setValue("drawStyle", nextType.drawStyle, options)
    // Phòng mới chuyển sang tính theo giường: gợi ý sẵn giường đầu tiên.
    if (
      nextType.hasBeds &&
      mode === MODAL_MODE.ADD &&
      form.getValues("beds").length === 0
    ) {
      form.setValue(
        "beds",
        [{ name: suggestBedName([]), occupied: false }],
        options
      )
    }
  }

  const handleSave = form.handleSubmit(async (values) => {
    const isSaved = await onSave(values)
    if (isSaved) onOpenChange(false)
  })

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title={mode === MODAL_MODE.ADD ? "Thêm phòng" : "Sửa phòng"}
      onSubmit={handleSave}
      loading={form.formState.isSubmitting}
      submitText={mode === MODAL_MODE.ADD ? "Thêm mới" : "Lưu"}
      contentClassName="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
    >
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            control={form.control}
            name="name"
            label="Tên phòng"
            placeholder="VD: Phòng 101"
            required
          />
          <FormSelect
            control={form.control}
            name="roomTypeId"
            label="Loại phòng"
            placeholder="Chọn loại phòng"
            options={roomTypeOptions}
            onValueChange={handleRoomTypeChange}
            description={
              occupiedCount > 0
                ? "Phòng đang có bệnh nhân: chỉ đổi được sang loại cùng cách tính"
                : undefined
            }
            required
          />
          <FormSelect
            control={form.control}
            name="floorId"
            label="Tầng"
            placeholder="Chọn tầng"
            options={floorSelectOptions}
            description={
              floors.length === 0
                ? "Chưa có tầng nào: thêm tầng ở tab Tầng"
                : undefined
            }
          />
          <FormSelect
            control={form.control}
            name="doctorId"
            label="Bác sĩ phụ trách"
            placeholder="Chọn bác sĩ (tuỳ chọn)"
            options={doctorSelectOptions}
          />
          {hasBeds ? null : (
            <FormInput
              control={form.control}
              name="capacity"
              label="Sức chứa (người)"
              type="number"
              placeholder="VD: 2"
              required
            />
          )}
          <FormField
            control={form.control}
            name="drawStyle"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Hình vẽ trên sơ đồ</FormLabel>
                <DrawStylePicker
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormDescription>{drawStyleHint}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          {hasBeds ? (
            <div className="sm:col-span-2">
              <RoomBedsField
                control={form.control}
                getBedNames={() =>
                  form.getValues("beds").map((bed) => bed.name)
                }
              />
            </div>
          ) : null}
          <div className="sm:col-span-2">
            <FormInput
              control={form.control}
              name="note"
              label="Ghi chú"
              placeholder="VD: Tầng 2, cạnh quầy lễ tân"
            />
          </div>
          <FormCheckbox
            control={form.control}
            name="isActive"
            label="Đang sử dụng (bỏ tick thì phòng ẩn khỏi sơ đồ và ô chọn phòng)"
            className="sm:col-span-2"
            disabled={occupiedCount > 0}
            description={
              occupiedCount > 0
                ? `Đang có ${occupiedCount} bệnh nhân nên chưa ngừng sử dụng được`
                : undefined
            }
          />
        </div>
      </Form>
    </DialogCommon>
  )
}
