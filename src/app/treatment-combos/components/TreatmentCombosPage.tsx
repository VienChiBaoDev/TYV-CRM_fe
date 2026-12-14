import { useQuery } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useMemo, useState } from "react"

import { FormulaFiltersBar } from "@/app/prescription-formulas/components/FormulaFiltersBar"
import { DataTable } from "@/components/data-table/data-table"
import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { PageHeader } from "@/components/UiCustom/PageHeader"
import { Button } from "@/components/ui/button"
import { PERMISSIONS } from "@/constants/permissions"
import { useCan } from "@/lib/permissions"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { useDeleteTreatmentComboMutation } from "../hooks/use-treatment-combo-mutations"
import { treatmentComboListQueryOptions } from "../queries/treatment-combo-query"
import type { TreatmentCombo } from "../types/treatment-combo"
import { ComboFormDialog } from "./ComboFormDialog"
import { createComboTableColumns } from "./combo-table-columns"

export function TreatmentCombosPage() {
  const canEdit = useCan(PERMISSIONS.CATALOG_WRITE)
  const [page, setPage] = useState(1)
  const [draftSearch, setDraftSearch] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editingCombo, setEditingCombo] = useState<TreatmentCombo | null>(null)
  const [comboToDelete, setComboToDelete] = useState<TreatmentCombo | null>(
    null
  )

  const { data: combos = [], isLoading } = useQuery(
    treatmentComboListQueryOptions()
  )
  const deleteMutation = useDeleteTreatmentComboMutation()

  const filtered = useMemo(() => {
    const keyword = appliedSearch.trim().toLowerCase()
    if (!keyword) return combos
    return combos.filter(
      (combo) =>
        combo.name.toLowerCase().includes(keyword) ||
        combo.code.toLowerCase().includes(keyword)
    )
  }, [combos, appliedSearch])

  const totalPages = Math.max(1, Math.ceil(filtered.length / DEFAULT_LIMIT))
  const safePage = Math.min(page, totalPages)
  const rowOffset = (safePage - 1) * DEFAULT_LIMIT
  const pageData = filtered.slice(rowOffset, rowOffset + DEFAULT_LIMIT)

  const columns = useMemo(
    () =>
      createComboTableColumns({
        rowOffset,
        canEdit,
        onEdit: (combo) => {
          setEditingCombo(combo)
          setFormOpen(true)
        },
        onDelete: setComboToDelete,
      }),
    [rowOffset, canEdit]
  )

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#e8ece9]">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col p-4">
        <PageHeader
          title="Combo điều trị"
          description="Gom nhiều dịch vụ điều trị lẻ thành combo với giá ưu đãi"
          actions={
            canEdit ? (
              <Button
                type="button"
                onClick={() => {
                  setEditingCombo(null)
                  setFormOpen(true)
                }}
                className="max-md:mb-2"
              >
                <Plus className="h-4 w-4" />
                Thêm combo
              </Button>
            ) : null
          }
        />

        <FormulaFiltersBar
          search={draftSearch}
          onSearchChange={setDraftSearch}
          onApply={() => {
            setAppliedSearch(draftSearch)
            setPage(1)
          }}
        />

        <div className="mt-4 min-h-0 flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={pageData}
            loading={isLoading}
            classNameTable="border-0 p-0 shadow-none"
            pageIndex={safePage - 1}
            pageCount={totalPages}
            onPageChange={(nextPageIndex) => setPage(nextPageIndex + 1)}
          />
        </div>
      </section>

      <ComboFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        combo={editingCombo}
      />

      <ConfirmDialog
        open={comboToDelete != null}
        onOpenChange={(open) => {
          if (!open) setComboToDelete(null)
        }}
        title="Xóa combo"
        message={
          comboToDelete
            ? `Bạn có chắc muốn xóa combo "${comboToDelete.name}"? Các dịch vụ đã chỉ định cho bệnh nhân không bị ảnh hưởng.`
            : ""
        }
        onConfirm={() =>
          comboToDelete &&
          deleteMutation.mutate(comboToDelete.id, {
            onSuccess: () => setComboToDelete(null),
          })
        }
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
