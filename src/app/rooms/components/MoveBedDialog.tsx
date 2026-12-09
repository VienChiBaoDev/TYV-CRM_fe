import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Form } from "@/components/ui/form"

import {
  buildMoveBedFormSchema,
  moveBedFormDefaultValues,
  type MoveBedFormInput,
  type MoveBedFormValues,
} from "../schemas/move-bed-form"
import type { Room } from "../types/room"
import { suggestMovedBedName } from "../utils/room-form"

interface MoveBedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Phòng đang chứa giường. */
  room: Room | null
  /** Mọi phòng của cơ sở, để chọn phòng đích. */
  rooms: Room[]
  onMove: (values: MoveBedFormValues) => Promise<boolean>
}

export function MoveBedDialog({
  open,
  onOpenChange,
  room,
  rooms,
  onMove,
}: MoveBedDialogProps) {
  // Phòng đích: cùng cơ sở (danh sách đã theo cơ sở), tính theo giường, đang sử dụng.
  const targetRooms = useMemo(
    () =>
      rooms.filter(
        (target) =>
          target.id !== room?.id && target.roomType.hasBeds && target.isActive
      ),
    [rooms, room]
  )

  const schema = useMemo(
    () =>
      buildMoveBedFormSchema({
        bedNamesByRoom: new Map(
          targetRooms.map((target) => [
            target.id,
            target.beds.map((bed) => bed.name),
          ])
        ),
      }),
    [targetRooms]
  )

  const form = useForm<MoveBedFormInput, unknown, MoveBedFormValues>({
    resolver: zodResolver(schema),
    defaultValues: moveBedFormDefaultValues,
  })
  const bedId = useWatch({ control: form.control, name: "bedId" })
  const roomId = useWatch({ control: form.control, name: "roomId" })

  useEffect(() => {
    if (!open) return
    // Phòng chỉ có 1 giường: chọn sẵn giường đó.
    const onlyBed = room?.beds.length === 1 ? room.beds[0] : null
    form.reset({
      ...moveBedFormDefaultValues,
      bedId: onlyBed?.id ?? "",
      name: onlyBed?.name ?? "",
    })
  }, [open, room, form])

  const bedOptions = useMemo(
    () =>
      (room?.beds ?? []).map((bed) => ({
        value: bed.id,
        label: bed.occupied ? `${bed.name} (đang có người)` : bed.name,
      })),
    [room]
  )
  const roomOptions = useMemo(
    () =>
      targetRooms.map((target) => ({
        value: target.id,
        label: `${target.name}${target.floor ? ` · ${target.floor.name}` : ""} (${target.beds.length} giường)`,
      })),
    [targetRooms]
  )

  const selectedBed = room?.beds.find((bed) => bed.id === bedId)

  /** Gợi ý lại tên mỗi khi đổi giường hoặc phòng đích (giữ tên cũ nếu chưa trùng). */
  const refreshSuggestedName = (nextBedId: string, nextRoomId: string) => {
    const bed = room?.beds.find((item) => item.id === nextBedId)
    if (!bed) return
    const target = targetRooms.find((item) => item.id === nextRoomId)
    form.setValue(
      "name",
      suggestMovedBedName(
        bed.name,
        (target?.beds ?? []).map((item) => item.name)
      ),
      { shouldDirty: true, shouldValidate: form.formState.isSubmitted }
    )
  }

  const handleMove = form.handleSubmit(async (values) => {
    const isMoved = await onMove(values)
    if (isMoved) onOpenChange(false)
  })

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title="Chuyển giường sang phòng khác"
      description={room ? `Từ ${room.name}` : undefined}
      onSubmit={handleMove}
      loading={form.formState.isSubmitting}
      submitText="Chuyển"
    >
      <Form {...form}>
        <div className="flex flex-col gap-4">
          <FormSelect
            control={form.control}
            name="bedId"
            label="Giường"
            placeholder="Chọn giường"
            options={bedOptions}
            onValueChange={(value) => refreshSuggestedName(value, roomId)}
            required
          />
          <FormSelect
            control={form.control}
            name="roomId"
            label="Sang phòng"
            placeholder={
              targetRooms.length === 0
                ? "Chưa có phòng tính theo giường nào khác"
                : "Chọn phòng đích"
            }
            options={roomOptions}
            disabled={targetRooms.length === 0}
            onValueChange={(value) => refreshSuggestedName(bedId, value)}
            required
          />
          <FormInput
            control={form.control}
            name="name"
            label="Tên giường ở phòng mới"
            placeholder="VD: Giường 4"
            required
          />
          {selectedBed?.occupied ? (
            <Alert>
              <AlertDescription>
                Giường đang có bệnh nhân: bệnh nhân sẽ chuyển theo giường sang
                phòng mới.
              </AlertDescription>
            </Alert>
          ) : null}
        </div>
      </Form>
    </DialogCommon>
  )
}
