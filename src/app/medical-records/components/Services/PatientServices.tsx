import { useMemo, useState, type ReactNode } from "react"
import { useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import { DataTable } from "@/components/data-table/data-table"
import { ConfirmDialog } from "@/components/UiCustom/DialogConfirm"
import { Button } from "@/components/ui/button"
import {
  useApplyComboMutation,
  useCancelPatientServiceMutation,
  useCreatePatientServiceMutation,
  useDeletePatientServiceMutation,
  useUpdatePatientServiceMutation,
} from "@/app/medical-records/hooks/use-patient-service-mutations"
import type { PatientService } from "@/app/medical-records/interfaces/patient-service"
import { patientServicesQueryOptions } from "@/app/medical-records/queries/patient-service-query"
import { PHARMACY_SERVICE_CODE } from "@/app/medical-records/mappers/map-patient-service-to-treatment-item"
import {
  PATIENT_SERVICE_MODE,
  type PatientServiceFormValues,
} from "@/app/medical-records/schemas/patient-service-form"

import { AddPatientServiceDialog } from "./AddPatientServiceDialog"
import { PatientServiceTableColumns } from "./patient-service-table-columns"

interface PatientServicesProps {
  /** Nội dung bên trái thanh công cụ (vd: tab chuyển Dịch vụ / Buổi điều trị) */
  toolbarStart?: ReactNode
}

export default function PatientServices({
  toolbarStart,
}: PatientServicesProps) {
  const { patientId = "" } = useParams()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<PatientService | null>(
    null
  )
  const [serviceToDelete, setServiceToDelete] = useState<PatientService | null>(
    null
  )
  const [serviceToCancel, setServiceToCancel] = useState<PatientService | null>(
    null
  )

  const { data: allServices = [], isLoading } = useQuery(
    patientServicesQueryOptions(patientId)
  )
  // Đơn thuốc chỉ thu tiền ở tab Thanh toán (API dùng chung nên lọc tại đây)
  const services = allServices.filter(
    (service) => service.serviceCode !== PHARMACY_SERVICE_CODE
  )

  const createMutation = useCreatePatientServiceMutation(patientId)
  const updateMutation = useUpdatePatientServiceMutation(patientId)
  const deleteMutation = useDeletePatientServiceMutation(patientId)
  const cancelMutation = useCancelPatientServiceMutation(patientId)
  const applyComboMutation = useApplyComboMutation(patientId)

  const columns = useMemo(
    () =>
      PatientServiceTableColumns({
        onEdit: (service) => {
          setEditingService(service)
          setDialogOpen(true)
        },
        onDelete: (service) => setServiceToDelete(service),
        onCancel: (service) => setServiceToCancel(service),
      }),
    []
  )

  const handleOpenCreate = () => {
    setEditingService(null)
    setDialogOpen(true)
  }

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open)
    if (!open) {
      setEditingService(null)
    }
  }

  const handleSaveService = (items: PatientServiceFormValues[]) => {
    const [values] = items
    if (values.serviceMode === PATIENT_SERVICE_MODE.COMBO) {
      applyComboMutation.mutate(values, {
        onSuccess: () => handleDialogOpenChange(false),
      })
      return
    }

    if (editingService) {
      updateMutation.mutate(
        { serviceId: editingService.id, values },
        {
          onSuccess: () => handleDialogOpenChange(false),
        }
      )
      return
    }

    createMutation.mutate(items, {
      onSuccess: () => handleDialogOpenChange(false),
    })
  }

  const handleConfirmDelete = () => {
    if (!serviceToDelete) return

    deleteMutation.mutate(serviceToDelete.id, {
      onSuccess: () => setServiceToDelete(null),
    })
  }

  const handleConfirmCancel = () => {
    if (!serviceToCancel) return

    cancelMutation.mutate(serviceToCancel.id, {
      onSuccess: () => setServiceToCancel(null),
    })
  }

  const isSubmitting =
    createMutation.isPending ||
    updateMutation.isPending ||
    applyComboMutation.isPending

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-white px-4 py-3">
        {toolbarStart}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={handleOpenCreate}>
            Thêm mới
          </Button>
          {/* <Button type="button" size="sm" className={PRIMARY_BTN}>
            Combo
          </Button> */}
        </div>
      </div>
      <div className="rounded-md border border-gray-200 bg-white">
        <DataTable
          columns={columns}
          data={services}
          loading={isLoading}
          classNameTable="!p-4 !pt-0"
        />
      </div>

      <AddPatientServiceDialog
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        onSave={handleSaveService}
        isSubmitting={isSubmitting}
        editingService={editingService}
      />

      <ConfirmDialog
        open={serviceToDelete != null}
        onOpenChange={(open) => {
          if (!open) setServiceToDelete(null)
        }}
        title="Xóa dịch vụ"
        message={
          serviceToDelete
            ? `Bạn có chắc muốn xóa dịch vụ "${serviceToDelete.serviceName}"?`
            : ""
        }
        onConfirm={handleConfirmDelete}
        loading={deleteMutation.isPending}
      />

      <ConfirmDialog
        open={serviceToCancel != null}
        onOpenChange={(open) => {
          if (!open) setServiceToCancel(null)
        }}
        title="Hủy dịch vụ"
        message={
          serviceToCancel
            ? `Hủy dịch vụ "${serviceToCancel.serviceName}"? Dịch vụ sẽ được vô hiệu hóa nhưng lịch sử phiếu thanh toán vẫn được giữ.`
            : ""
        }
        onConfirm={handleConfirmCancel}
        loading={cancelMutation.isPending}
      />
    </div>
  )
}
