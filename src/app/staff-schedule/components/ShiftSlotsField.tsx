import { useFieldArray, useFormContext } from "react-hook-form"
import { Plus, Trash2 } from "lucide-react"

import { FormInput } from "@/components/FieldCustom/FormInput"
import { Button } from "@/components/ui/button"

import type { ShiftSlot } from "../schemas/staff-shift-form"

/** Danh sách khung giờ (field `slots`) trong form cha, thêm/xóa được. */
export function ShiftSlotsField() {
  const { control } = useFormContext<{ slots: ShiftSlot[] }>()
  const slots = useFieldArray({ control, name: "slots" })

  return (
    <div className="space-y-2">
      {slots.fields.map((slot, index) => (
        <div key={slot.id} className="flex items-start gap-3">
          <FormInput
            control={control}
            name={`slots.${index}.startTime`}
            label={`Khung ${index + 1}: bắt đầu`}
            type="time"
            className="flex-1"
            required
          />
          <FormInput
            control={control}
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
        onClick={() => slots.append({ startTime: "18:00", endTime: "20:00" })}
      >
        <Plus className="mr-1.5 h-4 w-4" />
        Thêm khung giờ
      </Button>
    </div>
  )
}
