import { useMemo } from "react"

import { AddPatientServiceDialog } from "@/app/medical-records/components/Services/AddPatientServiceDialog"
import {
  useApplyComboMutation,
  useCreatePatientServiceMutation,
} from "@/app/medical-records/hooks/use-patient-service-mutations"
import {
  PATIENT_SERVICE_MODE,
  type PatientServiceFormValues,
} from "@/app/medical-records/schemas/patient-service-form"
import type { PendingIndicationVisit } from "../services/consultant-queue-api"

interface Props {
  visit: PendingIndicationVisit
  onClose: () => void
}

/** Chốt: mở dialog thêm dịch vụ điền sẵn chỉ định; lưu xong BE đánh dấu chỉ định đã chốt */
export function AcceptIndicationDialog({ visit, onClose }: Props) {
  const indicationIds = useMemo(
    () => visit.items.map((item) => item.id),
    [visit.items]
  )
  const createMutation = useCreatePatientServiceMutation(
    visit.patientId,
    indicationIds
  )
  const comboMutation = useApplyComboMutation(visit.patientId, indicationIds)

  const initialItems = useMemo(
    () =>
      visit.items.map((item) => ({
        catalogServiceId: item.catalogServiceId,
        quantity: item.sessionCount,
        note: [
          item.acupoints && `Huyệt/vùng: ${item.acupoints}`,
          item.minutes && `${item.minutes} phút`,
          item.note,
        ]
          .filter(Boolean)
          .join(" · "),
      })),
    [visit.items]
  )

  const handleSave = (items: PatientServiceFormValues[]) => {
    const [values] = items
    if (values.serviceMode === PATIENT_SERVICE_MODE.COMBO) {
      comboMutation.mutate(values, { onSuccess: onClose })
      return
    }
    createMutation.mutate(items, { onSuccess: onClose })
  }

  return (
    <AddPatientServiceDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      onSave={handleSave}
      isSubmitting={createMutation.isPending || comboMutation.isPending}
      initialItems={initialItems}
    />
  )
}
