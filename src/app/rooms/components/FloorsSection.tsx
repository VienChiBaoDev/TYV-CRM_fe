import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus } from "lucide-react"

import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { MODAL_MODE, type ModalModeType } from "@/constants/common"

import {
  useCreateFloorMutation,
  useDeleteFloorMutation,
  useUpdateFloorMutation,
} from "../hooks/use-room-mutations"
import { mapFloorFormValuesToPayload } from "../mappers/map-room"
import { floorListQueryOptions } from "../queries/room-query"
import type { FloorFormValues } from "../schemas/floor-form"
import type { Floor } from "../types/room"
import { FloorFormDialog } from "./FloorFormDialog"
import { SettingsSectionHeader } from "./SettingsSectionHeader"
import { createFloorTableColumns } from "./floor-table-columns"

interface FloorsSectionProps {
  clinicId: string | null
  clinicName: string | null
}

export function FloorsSection({ clinicId, clinicName }: FloorsSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<ModalModeType>(MODAL_MODE.ADD)
  const [editing, setEditing] = useState<Floor | null>(null)
  const [toDelete, setToDelete] = useState<Floor | null>(null)

  const { data: floors = [], isLoading } = useQuery(
    floorListQueryOptions(clinicId)
  )
  const createMutation = useCreateFloorMutation()
  const updateMutation = useUpdateFloorMutation()
  const deleteMutation = useDeleteFloorMutation()

  const columns = useMemo(
    () =>
      createFloorTableColumns({
        onEdit: (floor) => {
          setDialogMode(MODAL_MODE.EDIT)
          setEditing(floor)
          setDialogOpen(true)
        },
        onDelete: setToDelete,
      }),
    []
  )

  const nextSortOrder =
    floors.reduce((max, floor) => Math.max(max, floor.sortOrder), 0) + 1

  const openAdd = () => {
    setDialogMode(MODAL_MODE.ADD)
    setEditing(null)
    setDialogOpen(true)
  }

  const handleSave = async (values: FloorFormValues): Promise<boolean> => {
    try {
      if (dialogMode === MODAL_MODE.ADD) {
        if (!clinicId) return false
        await createMutation.mutateAsync(
          mapFloorFormValuesToPayload(values, clinicId)
        )
        return true
      }
      if (!editing) return false
      await updateMutation.mutateAsync({
        id: editing.id,
        payload: mapFloorFormValuesToPayload(values),
      })
      return true
    } catch {
      return false
    }
  }

  return (
    <section>
      <SettingsSectionHeader
        title={`Tầng${clinicName ? ` · ${clinicName}` : ""}`}
        description="Tầng của cơ sở đang chọn ở thanh bên. Sơ đồ phòng nhóm phòng theo tầng: tầng cao nằm trên, tầng thấp nằm dưới."
        action={
          <Button type="button" onClick={openAdd} disabled={!clinicId}>
            <Plus data-icon="inline-start" />
            Thêm tầng
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={floors}
        loading={isLoading}
        classNameTable="border-0 p-0 shadow-none"
      />
      <FloorFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        floor={editing}
        floors={floors}
        nextSortOrder={nextSortOrder}
        onSave={handleSave}
      />
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null)
        }}
        title="Xóa tầng"
        message={
          toDelete && toDelete.roomCount > 0
            ? `Xóa "${toDelete.name}"? ${toDelete.roomCount} phòng của tầng này sẽ chuyển sang "Chưa xếp tầng".`
            : `Xóa "${toDelete?.name ?? ""}"?`
        }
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
