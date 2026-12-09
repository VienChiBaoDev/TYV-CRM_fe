import { Plus, Trash2 } from "lucide-react"
import { useFieldArray, useFormState, type Control } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

import {
  ROOM_BEDS_MAX,
  type RoomFormInput,
  type RoomFormValues,
} from "../schemas/room-form"
import { suggestBedName } from "../utils/room-form"

interface RoomBedsFieldProps {
  control: Control<RoomFormInput, unknown, RoomFormValues>
  /** Tên giường hiện tại, để gợi ý tên giường mới không trùng. */
  getBedNames: () => string[]
}

export function RoomBedsField({ control, getBedNames }: RoomBedsFieldProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "beds" })
  const { errors } = useFormState({ control, name: "beds" })
  const listError = errors.beds?.message ?? errors.beds?.root?.message

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Giường</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={fields.length >= ROOM_BEDS_MAX}
          title={
            fields.length >= ROOM_BEDS_MAX
              ? `Tối đa ${ROOM_BEDS_MAX} giường mỗi phòng`
              : undefined
          }
          onClick={() =>
            append({ name: suggestBedName(getBedNames()), occupied: false })
          }
        >
          <Plus data-icon="inline-start" />
          Thêm giường
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-md border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
          Chưa có giường nào
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-1">
              <FormField
                control={control}
                name={`beds.${index}.name`}
                render={({ field: input }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input placeholder="VD: Giường 1" {...input} />
                    </FormControl>
                    {field.occupied ? (
                      <p className="text-xs text-amber-700">
                        Đang có bệnh nhân
                      </p>
                    ) : null}
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Giường đang có người không xoá được: BE cũng chặn. */}
              <span
                title={
                  field.occupied
                    ? "Giường đang có bệnh nhân, không thể xoá"
                    : "Xóa giường"
                }
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Xóa giường ${index + 1}`}
                  disabled={field.occupied}
                  onClick={() => remove(index)}
                  className="mt-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 />
                </Button>
              </span>
            </div>
          ))}
        </div>
      )}

      {listError ? (
        <p className="text-sm text-destructive">{listError}</p>
      ) : null}
    </div>
  )
}
