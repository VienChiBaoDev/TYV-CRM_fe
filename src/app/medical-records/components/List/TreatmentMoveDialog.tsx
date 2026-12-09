import { useQuery } from "@tanstack/react-query"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { useAdvanceStageMutation } from "@/app/appointments/hooks/use-appointment-mutations"
import type { Appointment } from "@/app/appointments/services/appointmentService"
import { roomOptionsQueryOptions } from "@/app/rooms/queries/room-query"
import { NO_ROOM_VALUE } from "@/app/rooms/utils/room-options"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface TreatmentMoveDialogProps {
  appointment: Appointment | null
  onOpenChange: (open: boolean) => void
}

/** Chuyển khách sang điều trị, kèm chọn phòng / giường trị liệu. */
export function TreatmentMoveDialog({
  appointment,
  onOpenChange,
}: TreatmentMoveDialogProps) {
  return (
    <Dialog open={appointment !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {appointment ? (
          <TreatmentMoveForm
            key={appointment.id}
            appointment={appointment}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function TreatmentMoveForm({
  appointment,
  onDone,
}: {
  appointment: Appointment
  onDone: () => void
}) {
  const [roomId, setRoomId] = useState(appointment.roomId ?? NO_ROOM_VALUE)
  const [bedId, setBedId] = useState(appointment.bedId ?? "")
  const mutation = useAdvanceStageMutation()

  const { data: rooms = [], isLoading } = useQuery(
    roomOptionsQueryOptions(appointment.clinicId)
  )
  const selectedRoom = rooms.find((room) => room.id === roomId)
  const beds = useMemo(
    () => (selectedRoom?.hasBeds ? selectedRoom.beds : []),
    [selectedRoom]
  )

  const submit = () => {
    if (selectedRoom?.hasBeds && !bedId) {
      toast.error("Vui lòng chọn giường")
      return
    }
    const unchanged =
      roomId === (appointment.roomId ?? NO_ROOM_VALUE) &&
      (bedId || null) === appointment.bedId
    mutation.mutate(
      {
        id: appointment.id,
        payload: unchanged
          ? { stage: "TREATMENT" }
          : {
              stage: "TREATMENT",
              roomId: roomId === NO_ROOM_VALUE ? null : roomId,
              bedId: selectedRoom?.hasBeds ? bedId : null,
            },
      },
      { onSuccess: onDone }
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Chuyển sang điều trị</DialogTitle>
        <DialogDescription>
          {appointment.patient?.fullName ?? "Khách hàng"} — chọn phòng và giường
          trị liệu (có thể để trống).
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Phòng
          </label>
          <Select
            value={roomId}
            onValueChange={(value) => {
              setRoomId(value)
              setBedId("")
            }}
            disabled={isLoading}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn phòng" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_ROOM_VALUE}>Không xếp phòng</SelectItem>
              {rooms.map((room) => (
                <SelectItem key={room.id} value={room.id}>
                  {room.name} · {room.floorName ?? room.roomTypeName} (
                  {room.occupiedCount}/{room.capacity})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedRoom?.hasBeds ? (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Giường *
            </label>
            <Select value={bedId} onValueChange={setBedId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn giường" />
              </SelectTrigger>
              <SelectContent>
                {beds.map((bed) => (
                  <SelectItem
                    key={bed.id}
                    value={bed.id}
                    disabled={bed.occupied && bed.id !== appointment.bedId}
                  >
                    {bed.name}
                    {bed.occupied && bed.id !== appointment.bedId
                      ? " (đang có người)"
                      : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      <DialogFooter>
        <Button
          variant="outline"
          onClick={onDone}
          disabled={mutation.isPending}
        >
          Hủy
        </Button>
        <Button onClick={submit} disabled={mutation.isPending}>
          {mutation.isPending ? "Đang chuyển..." : "Chuyển điều trị"}
        </Button>
      </DialogFooter>
    </>
  )
}
