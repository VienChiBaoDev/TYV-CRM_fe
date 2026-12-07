import type { Herb } from "@/app/medical-records/interfaces/types"
import type { Medicine } from "@/app/medicines/types/medicine"
import type {
  HerbDecoctionOrder,
  HerbDecoctionPrep,
} from "@/app/medical-records/constants/herb-decoction"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { MedicineCatalogCombobox } from "@/app/medical-records/components/MedicineCatalogCombobox"
import { getHerbLineTotal } from "@/app/medical-records/utils/herb-pricing"
import {
  HERB_DECOCTION_ORDER_OPTIONS,
  HERB_DECOCTION_PREP_OPTIONS,
} from "@/app/medical-records/constants/herb-decoction"
import { VisitFormSelect } from "./VisitFormSelect"

interface Props {
  herbs: Herb[]
  selectedMedicine: Medicine | null
  setSelectedMedicine: (medicine: Medicine | null) => void
  tempHerbQuantity: number | ""
  setTempHerbQuantity: (value: number | "") => void
  tempHerbDecoctionOrder: HerbDecoctionOrder
  setTempHerbDecoctionOrder: (value: HerbDecoctionOrder) => void
  tempHerbDecoctionPrep: HerbDecoctionPrep
  setTempHerbDecoctionPrep: (value: HerbDecoctionPrep) => void
  previewLineTotal: number
  canAddHerb: boolean
  prescriptionTotal: number
  showPrescriptionTotal: boolean
  onAddHerb: () => void
  onRemoveHerb: (index: number) => void
}

export function VisitHerbsSection({
  herbs,
  selectedMedicine,
  setSelectedMedicine,
  tempHerbQuantity,
  setTempHerbQuantity,
  tempHerbDecoctionOrder,
  setTempHerbDecoctionOrder,
  tempHerbDecoctionPrep,
  setTempHerbDecoctionPrep,
  previewLineTotal,
  canAddHerb,
  prescriptionTotal,
  showPrescriptionTotal,
  onAddHerb,
  onRemoveHerb,
}: Props) {
  return (
    <>
      <div className="rounded-xl border border-slate-200 p-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="block text-[10px] font-bold text-slate-500 uppercase">
            Dược liệu
          </span>
          {/* {showPrescriptionTotal && (
                <span className="text-[11px] font-bold text-emerald-800">
                  Tổng: {formatPrice(prescriptionTotal)} đ
                </span>
              )} */}
        </div>

        <div className="mb-3 space-y-2">
          <div>
            <label className="mb-1 block text-[10px] font-medium text-slate-600">
              Thuốc trong kho
            </label>
            <MedicineCatalogCombobox
              selectedMedicine={selectedMedicine}
              onChange={(medicineId) => {
                if (!medicineId) {
                  setSelectedMedicine(null)
                  setTempHerbQuantity("")
                }
              }}
              onSelectMedicine={(medicine) => {
                setSelectedMedicine(medicine)
                if (!tempHerbQuantity) setTempHerbQuantity(1)
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6 xl:items-end">
            <div>
              <label className="mb-1 block text-[10px] font-medium text-slate-600">
                Số lượng
              </label>
              <input
                type="number"
                min={0}
                step="any"
                placeholder="0"
                value={tempHerbQuantity}
                disabled={!selectedMedicine}
                onChange={(e) => {
                  const next = e.target.value
                  setTempHerbQuantity(next === "" ? "" : Number(next))
                }}
                className="border-slate-250 h-8 w-full rounded-lg border px-2.5 text-xs disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium text-slate-600">
                Đơn vị
              </label>
              <div className="border-slate-250 flex h-8 items-center rounded-lg border bg-slate-50 px-2.5 text-xs font-medium text-slate-600">
                {selectedMedicine?.unit ?? "—"}
              </div>
            </div>

            <VisitFormSelect
              id="herb-decoction-order"
              label="Thứ tự sắc"
              value={tempHerbDecoctionOrder}
              onValueChange={(value) =>
                setTempHerbDecoctionOrder(
                  value as typeof tempHerbDecoctionOrder
                )
              }
              options={HERB_DECOCTION_ORDER_OPTIONS}
              disabled={!selectedMedicine}
            />

            <VisitFormSelect
              id="herb-decoction-prep"
              label="Sắc thuốc"
              value={tempHerbDecoctionPrep}
              onValueChange={(value) =>
                setTempHerbDecoctionPrep(value as typeof tempHerbDecoctionPrep)
              }
              options={HERB_DECOCTION_PREP_OPTIONS}
              disabled={!selectedMedicine}
            />

            <div>
              <label className="mb-1 block text-[10px] font-medium text-slate-600">
                Thành tiền
              </label>
              <div className="flex h-8 items-center rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800">
                {previewLineTotal > 0
                  ? `${formatPrice(previewLineTotal)} đ`
                  : "—"}
              </div>
            </div>

            <button
              type="button"
              onClick={onAddHerb}
              disabled={!canAddHerb}
              className="h-8 cursor-pointer rounded-lg bg-primary px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 md:col-span-3 xl:col-span-1"
            >
              Thêm vị
            </button>
          </div>
        </div>

        {selectedMedicine && (
          <p className="mb-3 text-[10px] text-slate-500">
            Đơn giá: {formatPrice(selectedMedicine.unitPrice)} đ/
            {selectedMedicine.unit}
          </p>
        )}

        {herbs.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                <tr>
                  <th className="px-2.5 py-2">Thuốc</th>
                  <th className="px-2.5 py-2 text-right">SL</th>
                  <th className="hidden px-2.5 py-2 sm:table-cell">
                    Thứ tự sắc
                  </th>
                  <th className="hidden px-2.5 py-2 sm:table-cell">
                    Sắc thuốc
                  </th>
                  <th className="hidden px-2.5 py-2 text-right md:table-cell">
                    Đơn giá
                  </th>
                  <th className="px-2.5 py-2 text-right">Thành tiền</th>
                  <th className="px-2.5 py-2 text-center"> </th>
                </tr>
              </thead>
              <tbody>
                {herbs.map((herb, index) => {
                  const lineTotal = getHerbLineTotal(herb)

                  return (
                    <tr
                      key={`${herb.medicineId ?? herb.name}-${index}`}
                      className="border-t border-slate-100"
                    >
                      <td className="px-2.5 py-2 font-medium text-slate-800">
                        {herb.name}
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono text-slate-700">
                        {herb.quantity != null && herb.unit
                          ? `${herb.quantity} ${herb.unit}`
                          : herb.weight}
                      </td>
                      <td className="hidden px-2.5 py-2 text-slate-600 sm:table-cell">
                        {herb.decoctionOrder ?? "—"}
                      </td>
                      <td className="hidden px-2.5 py-2 text-slate-600 sm:table-cell">
                        {herb.decoctionPrep ?? "—"}
                      </td>
                      <td className="hidden px-2.5 py-2 text-right text-slate-600 md:table-cell">
                        {herb.unitPrice != null
                          ? `${formatPrice(herb.unitPrice)} đ`
                          : "—"}
                      </td>
                      <td className="px-2.5 py-2 text-right font-semibold text-emerald-800">
                        {lineTotal != null
                          ? `${formatPrice(lineTotal)} đ`
                          : "—"}
                      </td>
                      <td className="px-2.5 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => onRemoveHerb(index)}
                          className="hover:text-red-750 cursor-pointer font-bold text-red-500"
                          aria-label={`Xóa ${herb.name}`}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              {showPrescriptionTotal && (
                <tfoot>
                  <tr className="border-t border-slate-200 bg-emerald-50/60">
                    <td
                      colSpan={5}
                      className="hidden px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase md:table-cell"
                    >
                      Tổng thanh toán
                    </td>
                    <td
                      colSpan={2}
                      className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase sm:hidden"
                    >
                      Tổng
                    </td>
                    <td className="px-2.5 py-2 text-right text-sm font-bold text-emerald-800">
                      {formatPrice(prescriptionTotal)} đ
                    </td>
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        ) : (
          <p className="text-[10px] text-slate-400 italic">
            Chưa kê vị thuốc nào cho bài thuốc này
          </p>
        )}
      </div>
    </>
  )
}
