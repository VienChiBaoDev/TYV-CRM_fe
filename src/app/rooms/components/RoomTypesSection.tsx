import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus } from "lucide-react"

import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"

import {
  useCreateRoomTypeMutation,
  useDeleteRoomTypeMutation,
  useUpdateRoomTypeMutation,
} from "../hooks/use-room-mutations"
import { mapRoomTypeFormValuesToPayload } from "../mappers/map-room"
import { roomTypeListQueryOptions } from "../queries/room-query"
import type { RoomTypeFormValues } from "../schemas/room-type-form"
import type { RoomType } from "../types/room"
import { RoomTypeFormDialog } from "./RoomTypeFormDialog"
import { SettingsSectionHeader } from "./SettingsSectionHeader"
import { createRoomTypeTableColumns } from "./room-type-table-columns"

export function RoomTypesSection() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<ModalModeType>(MODAL_MODE.ADD)
  const [editing, setEditing] = useState<RoomType | null>(null)
  const [toDelete, setToDelete] = useState<RoomType | null>(null)

  const { data: roomTypes = [], isLoading } = useQuery(
    roomTypeListQueryOptions()
  )
  const createMutation = useCreateRoomTypeMutation()
  const updateMutation = useUpdateRoomTypeMutation()
  const deleteMutation = useDeleteRoomTypeMutation()

  const columns = useMemo(
    () =>
      createRoomTypeTableColumns({
        onEdit: (roomType) => {
          setDialogMode(MODAL_MODE.EDIT)
          setEditing(roomType)
          setDialogOpen(true)
        },
        onDelete: setToDelete,
      }),
    []
  )

  const openAdd = () => {
    setDialogMode(MODAL_MODE.ADD)
    setEditing(null)
    setDialogOpen(true)
  }

  const handleSave = async (values: RoomTypeFormValues): Promise<boolean> => {
    const payload = mapRoomTypeFormValuesToPayload(values)
    try {
      if (dialogMode === MODAL_MODE.ADD) {
        await createMutation.mutateAsync(payload)
        return true
      }
      if (!editing) return false
      await updateMutation.mutateAsync({ id: editing.id, payload })
      return true
    } catch {
      return false
    }
  }

  return (
    <section>
      <SettingsSectionHeader
        title="Loại phòng"
        description="Dùng chung cho mọi cơ sở. Mỗi loại chọn cách tính chỗ (theo giường hoặc sức chứa) và hình vẽ trên sơ đồ."
        action={
          <Button type="button" onClick={openAdd}>
            <Plus data-icon="inline-start" />
            Thêm loại phòng
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={roomTypes}
        loading={isLoading}
        classNameTable="border-0 p-0 shadow-none"
      />
      <RoomTypeFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        roomType={editing}
        roomTypes={roomTypes}
        onSave={handleSave}
      />
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null)
        }}
        title="Xóa loại phòng"
        message={`Xóa loại phòng "${toDelete?.name ?? ""}"?`}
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
