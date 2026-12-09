import { HerbPrescriptionTable } from "@/app/medical-records/components/HerbPrescriptionTable"
import { FormDialog } from "@/components/UiCustom/FormDialog"
import { Button } from "@/components/ui/button"
import { PERMISSIONS } from "@/constants/permissions"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import {
  PHARMACY_ORDER_ADVANCE_LABEL,
  PHARMACY_ORDER_NEXT_STATUS,
} from "../constants/pharmacy-order-status"
import type { PharmacyOrderStatus } from "../constants/pharmacy-order-status"
import { useUpdatePharmacyOrderStatusMutation } from "../hooks/use-pharmacy-order-mutations"
import type { PharmacyOrderDetail } from "../services/pharmacy-order-api"
import { mapSnapshotHerbs, snapshotUsageMethod } from "../utils/map-snapshot-herbs"
import { PharmacyOrderStatusBadge } from "./PharmacyOrderStatusBadge"

interface PharmacyOrderDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: PharmacyOrderDetail | null
  onUpdated?: (order: PharmacyOrderDetail) => void
}

export function PharmacyOrderDetailDialog({
  open,
  onOpenChange,
  order,
  onUpdated,
}: PharmacyOrderDetailDialogProps) {
  const canFulfill = useCan(PERMISSIONS.PHARMACY_FULFILL)
  const updateMutation = useUpdatePharmacyOrderStatusMutation()

  if (!order) return null

  const nextStatus = PHARMACY_ORDER_NEXT_STATUS[order.status]
  const canCancel =
    order.status !== "SHIPPED" && order.status !== "CANCELLED"

  const advance = (status: PharmacyOrderStatus) => {
    updateMutation.mutate(
      { id: order.id, status },
      { onSuccess: (data) => onUpdated?.(data) }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Phiếu đóng gói · ${order.patientName}`}
      description={`Lần khám ${order.visitNumber} · ${order.visitTitle}`}
      contentClassName="max-h-[85vh] overflow-y-auto sm:max-w-[720px]"
      footer={
        <div className="flex w-full flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
          {canFulfill && canCancel ? (
            <Button
              variant="outline"
              disabled={updateMutation.isPending}
              onClick={() => advance("CANCELLED")}
            >
              Hủy phiếu
            </Button>
          ) : null}
          {canFulfill && nextStatus ? (
            <Button
              disabled={updateMutation.isPending}
              onClick={() => advance(nextStatus)}
            >
              {PHARMACY_ORDER_ADVANCE_LABEL[nextStatus]}
            </Button>
          ) : null}
        </div>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <PharmacyOrderStatusBadge status={order.status} />
          <span className="text-xs text-slate-500">
            Báo lúc {formatDatetimeVi(order.reportedAt)} ·{" "}
            {order.reportedByName}
          </span>
        </div>

        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-slate-500">SĐT</dt>
            <dd className="text-slate-800">{order.snapshot.patient.phone}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Địa chỉ gửi</dt>
            <dd className="text-slate-800">
              {order.snapshot.patient.address || "—"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Bác sĩ</dt>
            <dd className="text-slate-800">
              {order.snapshot.visit.doctorName}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-500">Địa điểm khám</dt>
            <dd className="text-slate-800">{order.snapshot.visit.location}</dd>
          </div>
        </dl>

        {order.note ? (
          <p className="rounded-md bg-slate-50 p-2 text-xs text-slate-600">
            Ghi chú: {order.note}
          </p>
        ) : null}

        <div className="space-y-4">
          {order.snapshot.prescriptions.map((rx, index) => (
            <div
              key={index}
              className="space-y-2 rounded-lg border border-amber-100 bg-amber-50/40 p-3"
            >
              <p className="text-sm font-bold text-amber-900">
                {rx.formula?.trim() || `Bài ${index + 1}`}
                {rx.dosage ? (
                  <span className="ml-2 font-mono text-[10px] font-semibold text-emerald-800">
                    {rx.dosage}
                  </span>
                ) : null}
              </p>
              <HerbPrescriptionTable
                herbs={mapSnapshotHerbs(rx.herbs)}
                doseCount={rx.doseCount}
                usageMethod={snapshotUsageMethod(rx)}
                preparationFee={rx.preparationFee}
                compact
              />
            </div>
          ))}
        </div>
      </div>
    </FormDialog>
  )
}