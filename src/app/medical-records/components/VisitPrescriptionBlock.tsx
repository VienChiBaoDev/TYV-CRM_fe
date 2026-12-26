import {
  dispensableLotsQueryOptions,
  medicineAvailabilityQueryOptions,
} from "@/app/inventory/queries/inventory-query"
import { HerbLotLines } from "@/app/medical-records/components/HerbPrescriptionTable"
import { LotSelect } from "@/app/medical-records/components/LotSelect"
import { MedicineCatalogCombobox } from "@/app/medical-records/components/MedicineCatalogCombobox"
import {
  DEFAULT_HERB_DECOCTION_ORDER,
  HERB_DECOCTION_ORDER_OPTIONS,
  type HerbDecoctionOrder,
} from "@/app/medical-records/constants/herb-decoction"
import {
  DEFAULT_HERB_USAGE_METHOD,
  getHerbUsageMethodLabel,
  type HerbUsageMethod,
} from "@/app/medical-records/constants/herb-usage-method"
import type { VisitPrescription } from "@/app/medical-records/interfaces/types"
import {
  buildHerbFromMedicine,
  getDefaultPrescribeUnit,
  getHerbLineTotal,
  getHerbTotalQuantityLabel,
  getPrescribableUnits,
  getPrescriptionGrandTotal,
  getPrescriptionHerbsTotal,
  hasPricedHerbs,
  normalizeDoseCount,
  normalizePreparationFee,
  toCatalogQuantity,
} from "@/app/medical-records/utils/herb-pricing"
import {
  blockMessageForHerb,
  blockMessagesForHerbs,
  medicineIdsFromPrescriptions,
} from "@/app/medical-records/utils/herb-stock-guard"
import {
  getHerbWarnings,
  getMedicineNote,
} from "@/app/medical-records/utils/herb-warnings"
import {
  medicineDetailQueryOptions,
  medicineKeys,
} from "@/app/medicines/queries/medicine-query"
import type { Medicine } from "@/app/medicines/types/medicine"
import { FormulaPickerCombobox } from "@/app/prescription-formulas/components/FormulaPickerCombobox"
import type { PrescriptionFormula } from "@/app/prescription-formulas/types/prescription-formula"
import { applyFormulaToVisit } from "@/app/prescription-formulas/utils/apply-formula-to-visit"
import { useUsageMethods } from "@/app/settings/hooks/use-usage-methods"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { MoneyInput } from "@/components/FieldCustom/MoneyInput"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { Info, TriangleAlert, X } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const fieldLabelClassName =
  "block text-[11px] font-bold text-slate-500 uppercase"
const selectTriggerClassName = "mt-1 h-8 w-full text-xs shadow-xs"
const inputClassName =
  "border-slate-250 mt-1 w-full rounded-lg border px-3 py-1.5 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"

interface VisitPrescriptionBlockProps {
  index: number
  value: VisitPrescription
  allPrescriptions: VisitPrescription[]
  canRemove: boolean
  onChange: (next: VisitPrescription) => void
  onRemove: () => void
  /** Phiếu lâm sàng mới nhất ghi đang/nghi mang thai */
  isPregnant?: boolean
  /** Báo tên vị đang nhập dở (đã chọn thuốc, chưa bấm Thêm vị) để chặn lưu phiếu khám */
  onPendingHerbDraftChange?: (herbName: string | null) => void
}

export function VisitPrescriptionBlock({
  index,
  value,
  allPrescriptions,
  canRemove,
  onChange,
  onRemove,
  isPregnant = false,
  onPendingHerbDraftChange,
}: VisitPrescriptionBlockProps) {
  const { activeClinicId } = useActiveClinic()
  const [isApplyingFormula, setIsApplyingFormula] = useState(false)
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(
    null
  )
  const [tempHerbQuantity, setTempHerbQuantity] = useState<number | "">("")
  const [tempHerbUnit, setTempHerbUnit] = useState("")
  const [tempHerbDecoctionOrder, setTempHerbDecoctionOrder] =
    useState<HerbDecoctionOrder>(DEFAULT_HERB_DECOCTION_ORDER)
  const [tempHerbNote, setTempHerbNote] = useState("")
  const [primaryLotId, setPrimaryLotId] = useState("")
  const [secondLotId, setSecondLotId] = useState("")

  const usageMethods = useUsageMethods()
  const feeOf = (method: HerbUsageMethod): number => usageMethods.feeOf(method)

  const herbs = value.herbs

  useEffect(() => {
    onPendingHerbDraftChange?.(selectedMedicine?.name ?? null)
    return () => onPendingHerbDraftChange?.(null)
  }, [selectedMedicine, onPendingHerbDraftChange])

  const quantityNumber = Number(tempHerbQuantity)
  const canAddHerb =
    !!selectedMedicine && Number.isFinite(quantityNumber) && quantityNumber > 0
  const draftHerb =
    selectedMedicine && canAddHerb
      ? buildHerbFromMedicine(selectedMedicine, quantityNumber, {
          unit: tempHerbUnit,
          decoctionOrder: tempHerbDecoctionOrder,
          decoctionPrep: tempHerbNote,
        })
      : null
  const previewLineTotal = draftHerb?.lineTotal ?? 0
  const unitOptions = selectedMedicine
    ? getPrescribableUnits(selectedMedicine.unit)
    : []
  const herbsSubtotal = getPrescriptionHerbsTotal(herbs)
  const doseCount = normalizeDoseCount(value.doseCount)
  const {
    data: dispensableLots,
    isLoading: lotsLoading,
    isError: lotsError,
  } = useQuery({
    ...dispensableLotsQueryOptions(
      activeClinicId ?? "",
      selectedMedicine?.id ?? ""
    ),
  })
  const lots = dispensableLots ?? []
  const catalogNeed =
    selectedMedicine && canAddHerb
      ? Math.round(
          toCatalogQuantity(
            quantityNumber,
            tempHerbUnit || selectedMedicine.unit,
            selectedMedicine.unit
          ) *
            doseCount *
            1000
        ) / 1000
      : 0
  const primaryLot = lots.find((lot) => lot.lotId === primaryLotId)
  const primaryShort = Boolean(
    primaryLot && catalogNeed > 0 && primaryLot.remainingQuantity < catalogNeed
  )
  const secondLots = lots.filter((lot) => lot.lotId !== primaryLotId)
  const usageMethod = value.usageMethod ?? DEFAULT_HERB_USAGE_METHOD
  // Cách dùng đang bật; giữ thêm cách dùng của đơn này dù đã tắt / bị xóa để ô chọn không trống
  const usageMethodOptions = [
    ...usageMethods.active.map((item) => ({
      value: item.usageMethod,
      label: item.name,
    })),
    ...(usageMethods.active.some((item) => item.usageMethod === usageMethod)
      ? []
      : [
          {
            value: usageMethod,
            label: getHerbUsageMethodLabel(usageMethod, usageMethods.names),
          },
        ]),
  ]
  const preparationFee = normalizePreparationFee(value.preparationFee)
  const prescriptionGrandTotal = getPrescriptionGrandTotal(herbs, {
    doseCount: value.doseCount,
    preparationFee: value.preparationFee,
  })
  const showPrescriptionTotal = hasPricedHerbs(herbs)

  // Thông tin danh mục (liều, tương kỵ, PNCT) của các vị đã kê, để cảnh báo
  const queryClient = useQueryClient()
  const medicineIds = [
    ...new Set(herbs.flatMap((herb) => herb.medicineId ?? [])),
  ]
  const medicineResults = useQueries({
    queries: medicineIds.map((id) => medicineDetailQueryOptions(id)),
  })
  const medicineById = new Map<string, Medicine>()
  medicineResults.forEach((result) => {
    if (result.data) medicineById.set(result.data.id, result.data)
  })
  if (selectedMedicine) medicineById.set(selectedMedicine.id, selectedMedicine)
  // Tính kèm vị đang nhập để bác sĩ thấy cảnh báo trước khi bấm "Thêm vị"
  const herbsWithDraft = draftHerb ? [...herbs, draftHerb] : herbs
  const herbWarnings = getHerbWarnings(herbsWithDraft, medicineById, isPregnant)
  const selectedNote = getMedicineNote(selectedMedicine ?? undefined)
  const draftWarnings =
    herbsWithDraft.length > herbs.length ? herbWarnings[herbs.length] : []

  // Một query cho mọi vị đã kê + vị đang nhập (các bài dùng chung cache). Đổi tổng thang chỉ tính lại, không gọi API.
  const catalogMedicineIds = [
    ...new Set([
      ...medicineIdsFromPrescriptions(allPrescriptions),
      ...(selectedMedicine ? [selectedMedicine.id] : []),
    ]),
  ]
  const { data: stockRows, isSuccess: stockReady } = useQuery({
    ...medicineAvailabilityQueryOptions(
      activeClinicId ?? "",
      catalogMedicineIds
    ),
  })
  const stockById = new Map(
    (stockRows ?? []).map((row) => [row.medicineId, row])
  )
  // Tính kèm vị đang nhập để bác sĩ thấy cảnh báo trước khi thêm vị.
  const prescriptionsWithDraft = draftHerb
    ? allPrescriptions.map((rx, i) =>
        i === index ? { ...value, herbs: [...herbs, draftHerb] } : rx
      )
    : allPrescriptions
  // Kiểm tra tồn kho của vị đang nhập để bác sĩ thấy cảnh báo trước khi thêm vị.
  const stockBlockMessage =
    selectedMedicine && draftHerb && stockReady
      ? blockMessageForHerb({
          name: selectedMedicine.name,
          medicineId: selectedMedicine.id,
          prescriptions: prescriptionsWithDraft,
          stock: stockById.get(selectedMedicine.id),
        })
      : null
  // Kiểm tra cơ sở trên thanh menu để kiểm tra kho trước khi thêm vị.
  const assertClinicForStock = (): string | null => {
    if (activeClinicId) return activeClinicId
    toast.error("Chọn cơ sở trên thanh menu để kiểm tra kho trước khi thêm vị.")
    return null
  }

  const resetDraft = () => {
    setSelectedMedicine(null)
    setTempHerbQuantity("")
    setTempHerbDecoctionOrder(DEFAULT_HERB_DECOCTION_ORDER)
    setTempHerbNote("")
    setPrimaryLotId("")
    setSecondLotId("")
  }
  // Áp dụng công thức mẫu và kiểm tra tồn kho của vị đang nhập để bác sĩ thấy cảnh báo trước khi thêm vị.
  const handleApplyFormula = async (formula: PrescriptionFormula) => {
    const clinicId = assertClinicForStock()
    if (!clinicId) return
    setIsApplyingFormula(true)
    try {
      const applied = await applyFormulaToVisit(formula)
      const nextPrescriptions = allPrescriptions.map((rx, i) =>
        i === index
          ? {
              ...value,
              formula: applied.prescriptionFormula,
              dosage: applied.prescriptionDosage,
              herbs: applied.herbs,
            }
          : rx
      )
      onChange({
        formula: applied.prescriptionFormula,
        dosage: applied.prescriptionDosage,
        herbs: applied.herbs,
      })
      resetDraft()

      const medicineIds = medicineIdsFromPrescriptions(nextPrescriptions)
      if (medicineIds.length > 0) {
        const stockRows = await queryClient.fetchQuery(
          medicineAvailabilityQueryOptions(clinicId, medicineIds)
        )
        const stockById = new Map(stockRows.map((row) => [row.medicineId, row]))
        const blocked = blockMessagesForHerbs(
          applied.herbs,
          nextPrescriptions,
          stockById
        )
        if (blocked.length > 0) {
          toast.warning(
            `Đã áp dụng «${applied.prescriptionFormula}». Một số vị chưa đủ tồn — xóa hoặc thay trước khi lưu.`,
            {
              description: blocked.join("\n"),
              duration: 10_000,
            }
          )
        }
      }
    } catch {
      toast.error("Không thể áp dụng công thức. Vui lòng thử lại.")
    } finally {
      setIsApplyingFormula(false)
    }
  }

  // Thêm vị và kiểm tra tồn kho của vị đang nhập để bác sĩ thấy cảnh báo trước khi thêm vị.
  const addHerb = async () => {
    if (!draftHerb || !selectedMedicine) return
    const clinicId = assertClinicForStock()
    if (!clinicId) return
    try {
      const fetchedStock = await queryClient.fetchQuery(
        medicineAvailabilityQueryOptions(clinicId, [selectedMedicine.id])
      )
      const message = blockMessageForHerb({
        name: selectedMedicine.name,
        medicineId: selectedMedicine.id,
        prescriptions: prescriptionsWithDraft,
        stock: fetchedStock.find(
          (row) => row.medicineId === selectedMedicine.id
        ),
      })
      if (message) {
        toast.error(message)
        return
      }
    } catch {
      toast.error("Không kiểm tra được tồn kho. Thử lại sau.")
      return
    }
    const secondLot = primaryShort
      ? lots.find((lot) => lot.lotId === secondLotId)
      : undefined
    const picked = [primaryLot, secondLot].flatMap((lot) => (lot ? [lot] : []))
    onChange({
      ...value,
      herbs: [
        ...herbs,
        { ...draftHerb, ...(picked.length > 0 ? { lots: picked } : {}) },
      ],
    })
    resetDraft()
  }

  // Xóa vị và kiểm tra tồn kho của vị đang nhập để bác sĩ thấy cảnh báo trước khi xóa vị.
  const removeHerb = (herbIndex: number) => {
    onChange({
      ...value,
      herbs: herbs.filter((_, i) => i !== herbIndex),
    })
  }

  const setDoseCount = (raw: string) => {
    if (raw === "") {
      onChange({ ...value, doseCount: 1 })
      return
    }
    const next = Math.floor(Number(raw))
    if (!Number.isFinite(next) || next < 1) return
    onChange({ ...value, doseCount: next })
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-500 uppercase">
          Công thức mẫu {index > 0 ? `· Bài ${index + 1}` : ""}
        </span>
        <div className="flex items-center gap-2">
          <FormulaPickerCombobox
            loading={isApplyingFormula}
            onSelect={(formula) => {
              void handleApplyFormula(formula)
            }}
          />
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="rounded-full p-1 text-slate-400 hover:text-red-600"
              aria-label={`Xóa bài thuốc ${index + 1}`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={fieldLabelClassName}>Kê đơn</label>
          <input
            type="text"
            value={value.formula}
            onChange={(e) => onChange({ ...value, formula: e.target.value })}
            className={inputClassName}
            placeholder="e.g. TIỂU SÀI HỒ GIA GIẢM"
          />
        </div>
        <div>
          <label className={fieldLabelClassName}>Liều lượng uống</label>
          <input
            type="text"
            value={value.dosage}
            onChange={(e) => onChange({ ...value, dosage: e.target.value })}
            className={inputClassName}
            placeholder="e.g. 7 THÁNG x 14 TÚI 150ML"
          />
        </div>
      </div>

      <div>
        <span className="mb-3 block text-[10px] font-bold text-slate-500 uppercase">
          Dược liệu
        </span>

        <div className="mb-3 space-y-2">
          <div>
            <label className="mb-1 block text-[10px] font-medium text-slate-600">
              Vị thuốc
            </label>
            <MedicineCatalogCombobox
              selectedMedicine={selectedMedicine}
              onChange={(medicineId) => {
                if (!medicineId) {
                  setSelectedMedicine(null)
                  setTempHerbQuantity("")
                  setPrimaryLotId("")
                  setSecondLotId("")
                }
              }}
              onSelectMedicine={(medicine) => {
                queryClient.setQueryData(
                  medicineKeys.detail(medicine.id),
                  medicine
                )
                setSelectedMedicine(medicine)
                setTempHerbUnit(getDefaultPrescribeUnit(medicine.unit))
                if (!tempHerbQuantity) setTempHerbQuantity(1)
                setPrimaryLotId("")
                setSecondLotId("")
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
              {unitOptions.length > 1 ? (
                <Select value={tempHerbUnit} onValueChange={setTempHerbUnit}>
                  <SelectTrigger
                    aria-label="Đơn vị kê"
                    className="h-8 w-full text-xs shadow-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {unitOptions.map((unit) => (
                      <SelectItem key={unit} value={unit} className="text-xs">
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="border-slate-250 flex h-8 items-center rounded-lg border bg-slate-50 px-2.5 text-xs font-medium text-slate-600">
                  {selectedMedicine?.unit ?? "—"}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor={`herb-decoction-order-${index}`}
                className={fieldLabelClassName}
              >
                Thứ tự sắc
              </label>
              <Select
                value={tempHerbDecoctionOrder}
                onValueChange={(v) =>
                  setTempHerbDecoctionOrder(v as HerbDecoctionOrder)
                }
                disabled={!selectedMedicine}
              >
                <SelectTrigger
                  id={`herb-decoction-order-${index}`}
                  className={selectTriggerClassName}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HERB_DECOCTION_ORDER_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="text-xs"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor={`herb-note-${index}`}
                className="mb-1 block text-[10px] font-medium text-slate-600"
              >
                Ghi chú
              </label>
              <input
                id={`herb-note-${index}`}
                type="text"
                placeholder="Tuỳ chọn"
                value={tempHerbNote}
                disabled={!selectedMedicine}
                onChange={(e) => setTempHerbNote(e.target.value)}
                className="border-slate-250 h-8 w-full rounded-lg border px-2.5 text-xs disabled:bg-slate-50"
              />
            </div>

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
              onClick={() => {
                void addHerb()
              }}
              disabled={!canAddHerb || Boolean(stockBlockMessage)}
              className="h-8 cursor-pointer rounded-lg bg-primary px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 md:col-span-3 xl:col-span-1"
            >
              Thêm vị
            </button>
          </div>

          {selectedMedicine ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <LotSelect
                label="Lô"
                placeholder={
                  !activeClinicId
                    ? "Chọn cơ sở để xem lô"
                    : lotsLoading
                      ? "Đang tải lô..."
                      : lotsError
                        ? "Không tải được lô"
                        : lots.length === 0
                          ? "Không có lô còn hạn"
                          : "Chọn lô"
                }
                lots={lots}
                value={primaryLotId}
                disabled={!activeClinicId || lots.length === 0}
                onChange={(lotId) => {
                  setPrimaryLotId(lotId)
                  if (lotId === secondLotId) setSecondLotId("")
                }}
              />
              {primaryShort ? (
                <LotSelect
                  label="Lô 2"
                  placeholder={
                    secondLots.length === 0
                      ? "Không còn lô khác"
                      : "Chọn lô nối"
                  }
                  lots={secondLots}
                  value={secondLotId}
                  disabled={secondLots.length === 0}
                  onChange={setSecondLotId}
                />
              ) : null}
            </div>
          ) : null}
          {primaryShort && primaryLot ? (
            <p className="text-[11px] font-medium text-amber-700">
              Lô {primaryLot.lotNumber} còn{" "}
              {primaryLot.remainingQuantity.toLocaleString("vi-VN")}{" "}
              {primaryLot.unit}, dòng này cần{" "}
              {catalogNeed.toLocaleString("vi-VN")} {primaryLot.unit}. Chọn thêm
              lô 2.
            </p>
          ) : null}
        </div>

        {selectedMedicine && (
          <p className="mb-3 text-[10px] text-slate-500">
            Đơn giá: {formatPrice(selectedMedicine.unitPrice)} đ/
            {selectedMedicine.unit}
            {draftHerb && draftHerb.unit !== selectedMedicine.unit
              ? ` (= ${formatPrice(draftHerb.unitPrice ?? 0)} đ/${draftHerb.unit})`
              : ""}
            {selectedMedicine.minDose != null ||
            selectedMedicine.maxDose != null
              ? ` · Liều: ${selectedMedicine.minDose ?? "?"} – ${selectedMedicine.maxDose ?? "?"} g`
              : ""}
          </p>
        )}

        {selectedNote && (
          <p className="mb-3 flex items-start gap-1 text-[11px] font-medium text-amber-700">
            <Info className="mt-px size-3.5 shrink-0" />
            {selectedNote}
          </p>
        )}

        {draftWarnings.length > 0 && (
          <p
            role="alert"
            className="mb-3 flex items-center gap-1 text-[11px] font-semibold text-red-600"
          >
            <TriangleAlert className="size-3.5 shrink-0" />
            {draftWarnings.join(" · ")}
          </p>
        )}

        {stockBlockMessage ? (
          <p
            role="alert"
            className="mb-3 flex items-start gap-1 text-[11px] font-semibold text-red-600"
          >
            <TriangleAlert className="mt-px size-3.5 shrink-0" />
            {stockBlockMessage}
          </p>
        ) : null}

        {herbs.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                <tr>
                  <th className="px-2.5 py-2">Thuốc</th>
                  <th className="px-2.5 py-2 text-right">SL</th>
                  <th className="px-2.5 py-2 text-right">Tổng SL</th>
                  <th className="hidden px-2.5 py-2 sm:table-cell">
                    Thứ tự sắc
                  </th>
                  <th className="hidden px-2.5 py-2 sm:table-cell">Ghi chú</th>
                  <th className="hidden px-2.5 py-2 text-right md:table-cell">
                    Đơn giá
                  </th>
                  <th className="px-2.5 py-2 text-right">Thành tiền</th>
                  <th className="px-2.5 py-2 text-center"> </th>
                </tr>
              </thead>
              <tbody>
                {herbs.map((herb, herbIndex) => {
                  const lineTotal = getHerbLineTotal(herb)
                  const warnings = herbWarnings[herbIndex]
                  const stockMessage =
                    herb.medicineId && stockReady
                      ? blockMessageForHerb({
                          name: herb.name,
                          medicineId: herb.medicineId,
                          prescriptions: allPrescriptions,
                          stock: stockById.get(herb.medicineId),
                          kind: "inline",
                        })
                      : null
                  const hasIssue = warnings.length > 0 || Boolean(stockMessage)
                  const note = getMedicineNote(
                    herb.medicineId
                      ? medicineById.get(herb.medicineId)
                      : undefined
                  )

                  return (
                    <tr
                      key={`${herb.medicineId ?? herb.name}-${herbIndex}`}
                      className={
                        hasIssue
                          ? "border-t border-red-100 bg-red-50"
                          : "border-t border-slate-100"
                      }
                    >
                      <td className="px-2.5 py-2 font-medium text-slate-800">
                        <span className={hasIssue ? "text-red-700" : ""}>
                          {herb.name}
                        </span>
                        {warnings.length > 0 && (
                          <span className="mt-0.5 flex items-start gap-1 text-[10px] font-semibold text-red-600">
                            <TriangleAlert className="mt-px size-3 shrink-0" />
                            {warnings.join(" · ")}
                          </span>
                        )}
                        {stockMessage && (
                          <span className="mt-0.5 flex items-start gap-1 text-[10px] font-semibold text-red-600">
                            <TriangleAlert className="mt-px size-3 shrink-0" />
                            {stockMessage}
                          </span>
                        )}
                        {note && (
                          <span className="mt-0.5 flex items-start gap-1 text-[10px] font-normal text-amber-700">
                            <Info className="mt-px size-3 shrink-0" />
                            {note}
                          </span>
                        )}
                        <HerbLotLines lots={herb.lots} />
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono text-slate-700">
                        {herb.quantity != null && herb.unit
                          ? `${herb.quantity} ${herb.unit}`
                          : herb.weight}
                      </td>
                      <td
                        className={
                          stockMessage
                            ? "px-2.5 py-2 text-right font-mono font-semibold text-red-700"
                            : "px-2.5 py-2 text-right font-mono font-semibold text-slate-700"
                        }
                      >
                        {getHerbTotalQuantityLabel(herb, doseCount)}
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
                          onClick={() => removeHerb(herbIndex)}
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
                  <tr className="border-t border-slate-200 bg-slate-50/80">
                    <td
                      colSpan={6}
                      className="hidden px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase md:table-cell"
                    >
                      Tổng thành tiền (1 thang)
                    </td>
                    <td
                      colSpan={3}
                      className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase sm:hidden md:hidden"
                    >
                      1 thang
                    </td>
                    <td className="px-2.5 py-2 text-right text-xs font-semibold text-slate-700">
                      {formatPrice(herbsSubtotal)} đ
                    </td>
                    <td />
                  </tr>
                  <tr className="border-t border-slate-100 bg-slate-50/50">
                    <td
                      colSpan={6}
                      className="hidden px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase md:table-cell"
                    >
                      Tổng thang
                    </td>
                    <td
                      colSpan={3}
                      className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase sm:hidden md:hidden"
                    >
                      Số thang
                    </td>
                    <td className="px-2.5 py-2 text-right">
                      <input
                        type="number"
                        min={1}
                        step={1}
                        aria-label="Tổng số thang"
                        value={doseCount}
                        onChange={(e) => setDoseCount(e.target.value)}
                        className="border-slate-250 h-8 w-20 rounded-lg border px-2 text-right font-mono text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                      />
                    </td>
                    <td />
                  </tr>
                  <tr className="border-t border-slate-100 bg-slate-50/50">
                    <td
                      colSpan={6}
                      className="hidden px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase md:table-cell"
                    >
                      Sản phẩm
                    </td>
                    <td
                      colSpan={3}
                      className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase sm:hidden md:hidden"
                    >
                      Cách dùng
                    </td>
                    <td className="px-2.5 py-2 text-right">
                      <Select
                        value={usageMethod}
                        onValueChange={(v) =>
                          onChange({
                            ...value,
                            usageMethod: v as HerbUsageMethod,
                            // Đổi cách dùng thì phí tự theo bảng chi phí xử lý thuốc (vẫn sửa tay được)
                            preparationFee: feeOf(v as HerbUsageMethod),
                          })
                        }
                      >
                        <SelectTrigger
                          id={`herb-usage-method-${index}`}
                          className="border-slate-250 ml-auto h-8 w-full max-w-[9rem] text-xs shadow-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {usageMethodOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              className="text-xs"
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td />
                  </tr>
                  <tr className="border-t border-slate-100 bg-slate-50/50">
                    <td
                      colSpan={6}
                      className="hidden px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase md:table-cell"
                    >
                      Phí
                    </td>
                    <td
                      colSpan={3}
                      className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase sm:hidden md:hidden"
                    >
                      Phí
                    </td>
                    <td className="px-2.5 py-2 text-right">
                      <MoneyInput
                        aria-label="Phí chế biến"
                        min={0}
                        value={preparationFee}
                        onChange={(next) =>
                          onChange({ ...value, preparationFee: next })
                        }
                        className="border-slate-250 ml-auto h-8 w-28 text-xs shadow-none"
                      />
                    </td>
                    <td />
                  </tr>
                  <tr className="border-t border-slate-200 bg-emerald-50/60">
                    <td
                      colSpan={6}
                      className="hidden px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase md:table-cell"
                    >
                      Tổng thanh toán
                    </td>
                    <td
                      colSpan={3}
                      className="px-2.5 py-2 text-right text-[10px] font-bold text-slate-600 uppercase sm:hidden md:hidden"
                    >
                      Tổng TT
                    </td>
                    <td className="px-2.5 py-2 text-right text-sm font-bold text-emerald-800">
                      {formatPrice(prescriptionGrandTotal)} đ
                    </td>
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <p className="px-2.5 py-2 text-[10px] text-slate-400 italic">
              Chưa kê vị thuốc nào cho bài thuốc này
            </p>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-2.5 py-2">
              <label
                htmlFor={`dose-count-empty-${index}`}
                className="text-[10px] font-bold text-slate-600 uppercase"
              >
                Tổng thang
              </label>
              <input
                id={`dose-count-empty-${index}`}
                type="number"
                min={1}
                step={1}
                value={doseCount}
                onChange={(e) => setDoseCount(e.target.value)}
                className="border-slate-250 h-8 w-20 rounded-lg border px-2 text-right font-mono text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
