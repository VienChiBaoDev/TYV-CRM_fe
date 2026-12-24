import { useMemo, useState } from "react"

import { HerbPrescriptionTable } from "@/app/medical-records/components/HerbPrescriptionTable"
import type { Herb } from "@/app/medical-records/interfaces/types"
import { PERMISSIONS } from "@/constants/permissions"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { PHARMACY_STEP_LABEL } from "../constants/pharmacy-steps"
import type {
  PharmacyItemDetail,
  PharmacyOrderDetail,
} from "../services/pharmacy-order-api"
import {
  mapSnapshotHerbs,
  snapshotUsageMethod,
} from "../utils/map-snapshot-herbs"
import { PackHerbLots, type HerbLotPickState } from "./PackHerbLots"
import { PharmacyStepper } from "./PharmacyStepper"
import { PharmacyStepResult } from "./PharmacyStepResult"
import { SubmitPharmacyStepForm } from "./SubmitPharmacyStepForm"

interface PharmacyItemPanelProps {
  order: PharmacyOrderDetail
  item: PharmacyItemDetail
  /** Phiếu còn đang xử lý (chưa giao / chưa hủy) */
  canAct: boolean
  onUpdated?: (order: PharmacyOrderDetail) => void
}

function doctorPick(herb: Herb | undefined): HerbLotPickState {
  return {
    primary: herb?.lots?.[0]?.lotId ?? "",
    second: herb?.lots?.[1]?.lotId ?? "",
  }
}

/** Một bài thuốc: thanh bước + nội dung bước đang chọn + bảng vị thuốc. Đặt key = `${itemId}-${currentStep}`. */
export function PharmacyItemPanel({
  order,
  item,
  canAct,
  onUpdated,
}: PharmacyItemPanelProps) {
  const canFulfill = useCan(PERMISSIONS.PHARMACY_FULFILL)
  const currentIndex =
    item.currentStep === null
      ? item.steps.length - 1
      : item.steps.findIndex((s) => s.code === item.currentStep)
  // Nơi dùng đặt key theo bước hiện tại → sang bước mới thì chọn lại bước đó
  const [selected, setSelected] = useState(currentIndex)
  const [overrides, setOverrides] = useState<Record<number, HerbLotPickState>>(
    {}
  )
  const [lotGate, setLotGate] = useState<Record<number, boolean>>({})

  const step = item.steps[selected]
  const rx = order.snapshot.prescriptions[item.prescriptionIndex]
  const herbs = useMemo(() => (rx ? mapSnapshotHerbs(rx.herbs) : []), [rx])
  const pickAt = (index: number) => overrides[index] ?? doctorPick(herbs[index])
  const pickingLots =
    step?.code === "BOC_THUOC" && step.state === "TODO" && canAct && canFulfill
  const lotPicks = pickingLots
    ? herbs.flatMap((herb, index) => {
        if (!herb.medicineId) return []
        const pick = pickAt(index)
        const lotIds = [pick.primary, pick.second].filter(Boolean)
        return lotIds.length ? [{ herbIndex: index, lotIds }] : []
      })
    : undefined
  const lotsReady =
    !pickingLots ||
    herbs.every((herb, index) => !herb.medicineId || lotGate[index] === true)
  const packed = item.packedLots ?? []

  return (
    <div className="space-y-4">
      <PharmacyStepper item={item} selected={selected} onSelect={setSelected} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <h4 className="text-sm font-bold text-slate-800">
            Bước: {step ? PHARMACY_STEP_LABEL[step.code] : "—"}
          </h4>

          {item.currentStep === null && selected === item.steps.length - 1 ? (
            <p className="rounded-md bg-emerald-50 px-2 py-1.5 text-xs font-medium text-emerald-800">
              Bài đã hoàn tất
              {item.completedAt
                ? ` lúc ${formatDatetimeVi(item.completedAt)}`
                : ""}
              .
            </p>
          ) : null}

          {step?.result ? <PharmacyStepResult result={step.result} /> : null}

          {step?.state === "TODO" ? (
            canAct && canFulfill ? (
              <SubmitPharmacyStepForm
                order={order}
                item={item}
                onUpdated={onUpdated}
                lotPicks={lotPicks}
                lotsReady={lotsReady}
              />
            ) : (
              <p className="text-xs text-slate-500">Chưa hoàn thành.</p>
            )
          ) : null}
        </section>

        {rx ? (
          <section className="min-w-0 space-y-2">
            <h4 className="text-sm font-bold text-amber-900">
              {item.formula}
              {rx.dosage ? (
                <span className="ml-2 font-mono text-[10px] font-semibold text-emerald-800">
                  {rx.dosage}
                </span>
              ) : null}
            </h4>
            <HerbPrescriptionTable
              herbs={herbs}
              doseCount={rx.doseCount}
              usageMethod={snapshotUsageMethod(rx)}
              preparationFee={rx.preparationFee}
              compact
              renderLotCell={
                pickingLots
                  ? (herb, index) =>
                      herb.medicineId ? (
                        <PackHerbLots
                          compact
                          clinicId={order.clinicId}
                          herb={herb}
                          doseCount={rx.doseCount}
                          value={pickAt(index)}
                          onChange={(next) =>
                            setOverrides((prev) => ({ ...prev, [index]: next }))
                          }
                          onReady={(ready) =>
                            setLotGate((prev) =>
                              prev[index] === ready
                                ? prev
                                : { ...prev, [index]: ready }
                            )
                          }
                        />
                      ) : (
                        "—"
                      )
                  : packed.length
                    ? (herb) => {
                        const lines = packed.filter(
                          (row) => row.medicineId === herb.medicineId
                        )
                        if (!lines.length) return "—"
                        return (
                          <span className="block text-[10px] text-emerald-800">
                            {lines
                              .map(
                                (row) =>
                                  `${row.lotNumber}: ${row.quantity.toLocaleString("vi-VN")} ${row.unit}`
                              )
                              .join(" · ")}
                          </span>
                        )
                      }
                    : undefined
              }
            />
          </section>
        ) : null}
      </div>
    </div>
  )
}
