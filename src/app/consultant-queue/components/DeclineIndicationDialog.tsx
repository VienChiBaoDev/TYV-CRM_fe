import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { medicalRecordKeys } from "@/app/medical-records/queries/patient-medical-record-query"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { visitIndicationKeys } from "../queries/consultant-queue-query"
import {
  declineVisitIndications,
  type PendingIndicationVisit,
} from "../services/consultant-queue-api"

const QUICK_REASONS = ["Giá cao", "Cần suy nghĩ thêm", "Hẹn quay lại sau"]

interface Props {
  visit: PendingIndicationVisit
  onClose: () => void
}

export function DeclineIndicationDialog({ visit, onClose }: Props) {
  const queryClient = useQueryClient()
  const [reason, setReason] = useState("")
  const mutation = useMutation({
    mutationFn: () => declineVisitIndications(visit.visitId, reason.trim()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: visitIndicationKeys.all })
      void queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(visit.patientId),
      })
      toast.success("Đã ghi nhận không chốt")
      onClose()
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })

  return (
    <DialogCommon
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Không chốt chỉ định"
      description={`${visit.patientName} · Lần khám ${visit.visitNumber}`}
      submitText="Xác nhận"
      loading={mutation.isPending}
      onSubmit={() => {
        if (!reason.trim()) {
          toast.error("Vui lòng nhập lý do không chốt")
          return
        }
        mutation.mutate()
      }}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          {QUICK_REASONS.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={reason === item ? "default" : "outline"}
              onClick={() => setReason(item)}
            >
              {item}
            </Button>
          ))}
        </div>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Lý do khách không chốt (để telesale gọi lại)"
          maxLength={500}
          rows={3}
          aria-label="Lý do không chốt"
        />
      </div>
    </DialogCommon>
  )
}
