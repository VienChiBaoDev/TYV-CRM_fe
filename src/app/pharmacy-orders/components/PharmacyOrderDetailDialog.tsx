import { buildPrescriptionSlipData } from "@/app/medical-records/components/PrescriptionSlip/build-prescription-slip"
import { PrescriptionSlipPrintSheet } from "@/app/medical-records/components/PrescriptionSlip/PrescriptionSlipDocument"
import { usePrintPrescriptionSlip } from "@/app/medical-records/components/PrescriptionSlip/print-prescription-slip"
import { getHerbUsageMethodLabel } from "@/app/medical-records/constants/herb-usage-method"
import { useUsageMethods } from "@/app/settings/hooks/use-usage-methods"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { FormDialog } from "@/components/UiCustom/FormDialog"
import { PERMISSIONS } from "@/constants/permissions"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { Check, Pencil, Printer, TriangleAlert } from "lucide-react"
import { useState } from "react"
import {
  useAcknowledgePharmacyOrderChangeMutation,
  useCancelPharmacyOrderMutation,
  useUpdatePharmacyOrderAddressMutation,
} from "../hooks/use-pharmacy-order-mutations"
import type { PharmacyOrderDetail } from "../services/pharmacy-order-api"
import { mapSnapshotHerbs } from "../utils/map-snapshot-herbs"
import { CancelPharmacyOrderDialog } from "./CancelPharmacyOrderDialog"
import { PharmacyOrderStatusBadge } from "./PharmacyOrderStatusBadge"
import { PharmacyItemPanel } from "./PharmacyStepPanel"
import { StockWarningsBanner } from "./StockWarningsBanner"

function ShippingAddressField({
  order,
  editable,
  onUpdated,
}: {
  order: PharmacyOrderDetail
  editable: boolean
  onUpdated?: (order: PharmacyOrderDetail) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const mutation = useUpdatePharmacyOrderAddressMutation()
  const address = order.snapshot.patient.address

  return (
    <div>
      <dt className="flex items-center gap-1 font-semibold text-slate-500">
        Địa chỉ gửi
        {editable && draft === null ? (
          <button
            type="button"
            className="text-slate-400 hover:text-slate-700"
            aria-label="Sửa địa chỉ gửi"
            onClick={() => setDraft(address ?? "")}
          >
            <Pencil className="h-3 w-3" />
          </button>
        ) : null}
      </dt>
      {draft === null ? (
        <dd className="text-slate-800">{address || "—"}</dd>
      ) : (
        <dd className="mt-1 space-y-1.5">
          <Textarea
            rows={2}
            maxLength={500}
            autoFocus
            aria-label="Địa chỉ gửi"
            placeholder="Bỏ trống nếu khách nhận tại quầy"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex justify-end gap-1.5">
            <Button
              size="sm"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setDraft(null)}
            >
              Hủy
            </Button>
            <Button
              size="sm"
              disabled={mutation.isPending}
              onClick={() =>
                mutation.mutate(
                  { id: order.id, address: draft },
                  {
                    onSuccess: (data) => {
                      setDraft(null)
                      onUpdated?.(data)
                    },
                  }
                )
              }
            >
              Lưu
            </Button>
          </div>
        </dd>
      )}
    </div>
  )
}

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
  const usageMethods = useUsageMethods()
  const cancelMutation = useCancelPharmacyOrderMutation()
  const ackMutation = useAcknowledgePharmacyOrderChangeMutation()
  const { data: slipData, printSlip } = usePrintPrescriptionSlip()
  const [cancelReason, setCancelReason] = useState<string | null>(null)
  const [itemId, setItemId] = useState<string | null>(null)

  if (!order) return null

  const activeItemId =
    itemId && order.items.some((item) => item.itemId === itemId)
      ? itemId
      : (order.items[0]?.itemId ?? null)
  const activeItem = order.items.find((item) => item.itemId === activeItemId)
  const activeRx = activeItem
    ? order.snapshot.prescriptions[activeItem.prescriptionIndex]
    : undefined
  const canPrintSlip = Boolean(activeRx?.herbs.length)

  const isOpen = order.status !== "SHIPPED" && order.status !== "CANCELLED"

  const handlePrintSlip = () => {
    if (!activeItem || !activeRx) return
    const herbs = mapSnapshotHerbs(activeRx.herbs)
    const packed = activeItem.packedLots ?? []
    printSlip(
      buildPrescriptionSlipData({
        patientName: order.snapshot.patient.fullName,
        address: order.snapshot.patient.address,
        phone: order.snapshot.patient.phone,
        formula: activeRx.formula,
        dosage: activeRx.dosage,
        usageMethod: activeRx.usageMethod,
        usageMethodNames: usageMethods.names,
        doseCount: activeRx.doseCount,
        herbs,
        doctorName: order.snapshot.visit.doctorName,
        visitDate: order.snapshot.visit.visitDate,
        lotLabel: packed.length
          ? (herb) =>
              packed
                .filter((row) => row.medicineId === herb.medicineId)
                .map((row) => row.lotNumber)
                .join(", ")
          : undefined,
      })
    )
  }

  return (
    <>
      <PrescriptionSlipPrintSheet data={slipData} />
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={`Đơn thuốc · ${order.patientName}`}
        description={`Lần khám ${order.visitNumber} · ${order.visitTitle}`}
        contentClassName="sm:max-w-6xl"
        footer={
          <div className="flex w-full flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              disabled={!canPrintSlip}
              onClick={handlePrintSlip}
            >
              <Printer className="h-4 w-4" />
              In đơn thuốc
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Đóng
            </Button>
            {canFulfill && isOpen ? (
              <Button
                variant="outline"
                className="border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => setCancelReason("")}
              >
                Hủy phiếu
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

          {order.status === "CANCELLED" ? (
            <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
              Đã hủy
              {order.cancelledAt
                ? ` lúc ${formatDatetimeVi(order.cancelledAt)}`
                : ""}
              {order.cancelledByName ? ` · ${order.cancelledByName}` : ""}
              {order.cancelReason ? (
                <span className="mt-0.5 block">
                  Lý do: {order.cancelReason}
                </span>
              ) : null}
            </p>
          ) : null}

          {isOpen ? (
            <StockWarningsBanner warnings={order.stockWarnings} />
          ) : null}

          {order.visitChangedAt && isOpen ? (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2"
            >
              <TriangleAlert className="h-4 w-4 shrink-0 text-red-600" />
              <p className="min-w-0 flex-1 text-xs text-red-800">
                <span className="font-semibold">Bác sĩ đã sửa đơn</span> lúc{" "}
                {formatDatetimeVi(order.visitChangedAt)}. Phiếu này vẫn theo đơn
                lúc báo.
              </p>
              {canFulfill ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={ackMutation.isPending}
                    onClick={() =>
                      ackMutation.mutate(order.id, {
                        onSuccess: (data) => onUpdated?.(data),
                      })
                    }
                  >
                    Tiếp tục theo phiếu cũ
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      setCancelReason(
                        "Bác sĩ đã sửa đơn, cần báo lại phiếu mới"
                      )
                    }
                  >
                    Hủy để bác sĩ báo lại
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          <dl className="grid gap-2 text-xs sm:grid-cols-4">
            <div>
              <dt className="font-semibold text-slate-500">SĐT</dt>
              <dd className="text-slate-800">{order.snapshot.patient.phone}</dd>
            </div>
            <ShippingAddressField
              key={order.id}
              order={order}
              editable={canFulfill && isOpen}
              onUpdated={onUpdated}
            />
            <div>
              <dt className="font-semibold text-slate-500">Bác sĩ</dt>
              <dd className="text-slate-800">
                {order.snapshot.visit.doctorName}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Địa điểm khám</dt>
              <dd className="text-slate-800">
                {order.snapshot.visit.location}
              </dd>
            </div>
          </dl>

          {order.note ? (
            <p className="rounded-md bg-slate-50 p-2 text-xs text-slate-600">
              Ghi chú: {order.note}
            </p>
          ) : null}

          {order.items.length > 0 ? (
            <Tabs
              value={activeItemId ?? undefined}
              onValueChange={setItemId}
              key={order.id}
            >
              {order.items.length > 1 ? (
                <TabsList>
                  {order.items.map((item) => (
                    <TabsTrigger key={item.itemId} value={item.itemId}>
                      {item.formula} ·{" "}
                      {getHerbUsageMethodLabel(
                        item.usageMethod,
                        usageMethods.names
                      )}
                      {item.currentStep === null ? (
                        <Check
                          className="ml-1 h-3.5 w-3.5 text-emerald-600"
                          aria-label="đã xong"
                        />
                      ) : null}
                    </TabsTrigger>
                  ))}
                </TabsList>
              ) : (
                <p className="text-xs font-semibold text-slate-600">
                  {order.items[0].formula} ·{" "}
                  {getHerbUsageMethodLabel(
                    order.items[0].usageMethod,
                    usageMethods.names
                  )}
                </p>
              )}
              {order.items.map((item) => (
                <TabsContent
                  key={item.itemId}
                  value={item.itemId}
                  className="mt-3"
                >
                  <PharmacyItemPanel
                    key={`${item.itemId}-${item.currentStep}`}
                    order={order}
                    item={item}
                    canAct={isOpen}
                    onUpdated={onUpdated}
                  />
                </TabsContent>
              ))}
            </Tabs>
          ) : null}
        </div>

        {cancelReason !== null ? (
          <CancelPharmacyOrderDialog
            open
            onOpenChange={(next) => !next && setCancelReason(null)}
            defaultReason={cancelReason}
            description="Phiếu hủy sẽ hủy luôn dòng tiền thuốc bên Thanh toán."
            loading={cancelMutation.isPending}
            onConfirm={(reason) =>
              cancelMutation.mutate(
                { id: order.id, reason },
                {
                  onSuccess: (data) => {
                    setCancelReason(null)
                    onUpdated?.(data)
                  },
                }
              )
            }
          />
        ) : null}
      </FormDialog>
    </>
  )
}
