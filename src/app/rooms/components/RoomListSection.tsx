import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus } from "lucide-react"

import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"

import {
  useCreateRoomMutation,
  useDeleteRoomMutation,
  useMoveBedMutation,
  useUpdateRoomMutation,
} from "../hooks/use-room-mutations"
import { mapRoomFormValuesToPayload } from "../mappers/map-room"
import {
  floorListQueryOptions,
  roomListQueryOptions,
  roomTypeListQueryOptions,
} from "../queries/room-query"
import type { MoveBedFormValues } from "../schemas/move-bed-form"
import type { RoomFormValues } from "../schemas/room-form"
import type { Room } from "../types/room"
import { MoveBedDialog } from "./MoveBedDialog"
import { RoomFormDialog } from "./RoomFormDialog"
import { SettingsSectionHeader } from "./SettingsSectionHeader"
import { createRoomTableColumns } from "./room-table-columns"

interface RoomListSectionProps {
  clinicId: string | null
  clinicName: string | null
}

function getDeleteRoomMessage(room: Room | null): string {
  if (!room) return ""
  const bedNote =
    room.beds.length > 0
      ? ` ${room.beds.length} giường trong phòng cũng bị xoá (muốn giữ giường thì chuyển sang phòng khác trước).`
      : ""
  return `Xóa phòng "${room.name}"?${bedNote} Lịch hẹn cũ gắn phòng này sẽ không còn tên phòng.`
}

export function RoomListSection({
  clinicId,
  clinicName,
}: RoomListSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<ModalModeType>(MODAL_MODE.ADD)
  const [editing, setEditing] = useState<Room | null>(null)
  const [toDelete, setToDelete] = useState<Room | null>(null)
  const [moveFrom, setMoveFrom] = useState<Room | null>(null)

  const { data: roomTypes = [] } = useQuery(roomTypeListQueryOptions())
  const { data: floors = [] } = useQuery(floorListQueryOptions(clinicId))
  const { data: rooms = [], isLoading } = useQuery(
    roomListQueryOptions(clinicId)
  )

  const createMutation = useCreateRoomMutation()
  const updateMutation = useUpdateRoomMutation()
  const deleteMutation = useDeleteRoomMutation()
  const moveBedMutation = useMoveBedMutation()

  const columns = useMemo(
    () =>
      createRoomTableColumns({
        onEdit: (room) => {
          setDialogMode(MODAL_MODE.EDIT)
          setEditing(room)
          setDialogOpen(true)
        },
        onDelete: setToDelete,
        onMoveBed: setMoveFrom,
      }),
    []
  )

  const openAdd = () => {
    setDialogMode(MODAL_MODE.ADD)
    setEditing(null)
    setDialogOpen(true)
  }

  const handleSave = async (values: RoomFormValues): Promise<boolean> => {
    const typeDrawStyle = roomTypes.find(
      (roomType) => roomType.id === values.roomTypeId
    )?.drawStyle
    try {
      if (dialogMode === MODAL_MODE.ADD) {
        if (!clinicId) return false
        await createMutation.mutateAsync(
          mapRoomFormValuesToPayload(values, typeDrawStyle, clinicId)
        )
        return true
      }
      if (!editing) return false
      await updateMutation.mutateAsync({
        id: editing.id,
        payload: mapRoomFormValuesToPayload(values, typeDrawStyle),
      })
      return true
    } catch {
      return false
    }
  }

  const handleMoveBed = async (values: MoveBedFormValues): Promise<boolean> => {
    try {
      await moveBedMutation.mutateAsync({
        id: values.bedId,
        payload: { roomId: values.roomId, name: values.name },
      })
      return true
    } catch {
      return false
    }
  }

  const canAdd = Boolean(clinicId) && roomTypes.length > 0

  return (
    <section>
      <SettingsSectionHeader
        title={`Phòng${clinicName ? ` · ${clinicName}` : ""}`}
        description="Bệnh nhân được xếp vào phòng khi đặt lịch hoặc tiếp nhận, và rời phòng khi lịch hẹn hoàn thành. Nút ⇄ ở phòng tính theo giường để chuyển giường sang phòng khác."
        action={
          // Button disabled có pointer-events-none: đặt title ở span bọc ngoài.
          <span
            title={
              roomTypes.length === 0 ? "Hãy thêm loại phòng trước" : undefined
            }
          >
            <Button type="button" onClick={openAdd} disabled={!canAdd}>
              <Plus data-icon="inline-start" />
              Thêm phòng
            </Button>
          </span>
        }
      />
      <DataTable
        columns={columns}
        data={rooms}
        loading={isLoading}
        classNameTable="border-0 p-0 shadow-none"
      />
      <RoomFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        room={editing}
        rooms={rooms}
        roomTypes={roomTypes}
        floors={floors}
        clinicId={clinicId}
        onSave={handleSave}
      />
      <MoveBedDialog
        open={moveFrom !== null}
        onOpenChange={(open) => {
          if (!open) setMoveFrom(null)
        }}
        room={moveFrom}
        rooms={rooms}
        onMove={handleMoveBed}
      />
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null)
        }}
        title="Xóa phòng"
        message={getDeleteRoomMessage(toDelete)}
        onConfirm={() => {
          if (!toDelete) return
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }}
        loading={deleteMutation.isPending}
      />
    </section>
  )
}
