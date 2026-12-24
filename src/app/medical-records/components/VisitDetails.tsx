import { ClinicalImageZone } from "@/app/medical-records/components/ClinicalImageZone"
import { HerbPrescriptionTable } from "@/app/medical-records/components/HerbPrescriptionTable"
import { buildPrescriptionSlipData } from "@/app/medical-records/components/PrescriptionSlip/build-prescription-slip"
import { PrescriptionSlipPrintSheet } from "@/app/medical-records/components/PrescriptionSlip/PrescriptionSlipDocument"
import { usePrintPrescriptionSlip } from "@/app/medical-records/components/PrescriptionSlip/print-prescription-slip"
import type { ClinicalImageCategory } from "@/app/medical-records/constants/clinical-image"
import { CLINICAL_IMAGE_CATEGORY_LABELS } from "@/app/medical-records/constants/clinical-image"
import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import type {
  ClinicalImage,
  VisitIndicationStatus,
  VisitPrescription,
} from "@/app/medical-records/interfaces/types"
import { CancelPharmacyOrderDialog } from "@/app/pharmacy-orders/components/CancelPharmacyOrderDialog"
import { PharmacyOrderStatusBadge } from "@/app/pharmacy-orders/components/PharmacyOrderStatusBadge"
import { StockWarningsBanner } from "@/app/pharmacy-orders/components/StockWarningsBanner"
import { PHARMACY_STEP_LABEL } from "@/app/pharmacy-orders/constants/pharmacy-steps"
import {
  useCancelPharmacyOrderForVisitMutation,
  useReportPharmacyOrderMutation,
} from "@/app/pharmacy-orders/hooks/use-pharmacy-order-mutations"
import { activePharmacyOrderByVisitQueryOptions } from "@/app/pharmacy-orders/queries/pharmacy-order-query"
import { SaveFormulaDialog } from "@/app/prescription-formulas/components/SaveFormulaDialog"
import { useUsageMethods } from "@/app/settings/hooks/use-usage-methods"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { PERMISSIONS } from "@/constants/permissions"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { useQuery } from "@tanstack/react-query"
import {
  Activity,
  Edit,
  Eye,
  Heart,
  Info,
  Leaf,
  Loader2,
  Pill,
  Printer,
  Stethoscope,
} from "lucide-react"
import { useMemo, useState } from "react"

const INDICATION_STATUS_LABEL: Record<VisitIndicationStatus, string> = {
  PENDING: "Chờ chốt",
  ACCEPTED: "Đã chốt",
  DECLINED: "Không chốt",
}

const CLINICAL_IMAGE_SECTIONS: ClinicalImageCategory[] = [
  "DIAGNOSIS",
  "LAB_RESULT",
  "OTHER",
]

function createEmptyClinicalImagesByCategory(): Record<
  ClinicalImageCategory,
  ClinicalImage[]
> {
  return {
    DIAGNOSIS: [],
    LAB_RESULT: [],
    OTHER: [],
  }
}

export default function VisitDetails() {
  const [savingRx, setSavingRx] = useState<VisitPrescription | null>(null)
  const [confirmReportOpen, setConfirmReportOpen] = useState(false)
  const [shippingAddress, setShippingAddress] = useState("")
  const [cancelOrderOpen, setCancelOrderOpen] = useState(false)
  const cancelOrderMutation = useCancelPharmacyOrderForVisitMutation()
  const {
    activePatient,
    activeVisit,
    patientId,
    openEditVisitModal,
    handleClinicalImageUpload,
    handleClinicalImageDelete,
    isClinicalImageBusy,
    clinicalImageError,
  } = useMedicalRecordContext()

  const canReport = useCan(PERMISSIONS.PHARMACY_REPORT)
  const { names: usageMethodNames } = useUsageMethods()
  const { data: slipData, printSlip } = usePrintPrescriptionSlip()
  const hasHerbs = (activeVisit?.prescriptions ?? []).some(
    (rx) => rx.herbs.length > 0
  )

  const { data: activePharmacyOrder } = useQuery(
    activePharmacyOrderByVisitQueryOptions(
      patientId ?? "",
      activeVisit?.id ?? ""
    )
  )
  const reportMutation = useReportPharmacyOrderMutation()

  const imagesByCategory = useMemo(() => {
    const grouped = createEmptyClinicalImagesByCategory()

    for (const image of activeVisit?.clinicalImages ?? []) {
      grouped[image.category].push(image)
    }

    return grouped
  }, [activeVisit?.id, activeVisit?.clinicalImages])

  if (!activeVisit) return null

  return (
    <section className="relative" id="current-visit-details">
      <PrescriptionSlipPrintSheet data={slipData} />
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 pl-6 shadow-xs lg:p-8 lg:pl-10">
        <div
          className={`absolute top-0 bottom-0 left-0 w-1.5 ${
            activeVisit.status === "Cần TD"
              ? "bg-amber-500"
              : activeVisit.status === "Online"
                ? "bg-blue-600"
                : "bg-primary"
          }`}
        ></div>

        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-display text-slate-850 text-lg font-bold tracking-tight">
                Lần khám {activeVisit.visitNumber} – {activeVisit.title}
              </h4>
              <span className="font-mono text-xs font-semibold text-slate-500">
                ({activeVisit.date})
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              <span className="font-bold text-slate-600">
                {activeVisit.doctor}
              </span>{" "}
              · Giao thức:{" "}
              <span className="font-semibold text-emerald-800">
                {activeVisit.mode}
              </span>{" "}
              · Địa điểm chẩn trị:{" "}
              <span className="font-medium">{activeVisit.location}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                activeVisit.status === "Kế hoạch"
                  ? "bg-slate-100 text-slate-600"
                  : "bg-emerald-55 border border-emerald-100/60 text-emerald-700"
              }`}
            >
              {activeVisit.status === "Kế hoạch"
                ? "Chưa kiểm tra"
                : "● Hoàn tất"}
            </span>

            <button
              id="edit-active-visit-btn"
              onClick={openEditVisitModal}
              className="border-slate-250 inline-flex cursor-pointer items-center gap-1 rounded-lg border p-1 px-3 text-xs font-bold text-slate-700 transition-all hover:bg-slate-50"
            >
              <Edit className="text-slate-550 h-3.5 w-3.5" />
              Sửa
            </button>
          </div>
        </div>

        {activeVisit.bloodPressure !== "--" && (
          <div
            className="mb-6 flex flex-wrap items-center gap-4"
            id="vitals-badges"
          >
            <div className="flex items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-50 px-4 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Heart className="h-4 w-4 fill-current" />
              </div>
              <div>
                <p className="font-mono text-base leading-tight font-bold tracking-tight text-slate-800">
                  {activeVisit.bloodPressure}
                </p>
                <p className="text-[9px] font-bold tracking-wider text-slate-400">
                  HA (MMHG)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-50 px-4 py-2">
              <div className="flex h-8 w-8 animate-pulse items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono text-base leading-tight font-bold tracking-tight text-slate-800">
                  {activeVisit.pulse}
                </p>
                <p className="text-[9px] font-bold tracking-wider text-slate-400">
                  MẠCH/PHÚT
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div id="symptoms-block" className="space-y-2">
              <h5 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#1b5e3a] uppercase">
                <Info className="h-3.5 w-3.5" /> Triệu chứng & bệnh sử
              </h5>
              <div className="rounded-xl border border-slate-200/50 bg-slate-50 p-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-slate-700 shadow-2xs">
                {activeVisit.symptoms || (
                  <span className="text-slate-405 italic">
                    Chưa điền thông tin triệu chứng lâm sàng.
                  </span>
                )}
              </div>
            </div>

            <div id="pulse-analysis-block" className="space-y-2">
              <h5 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#1b5e3a] uppercase">
                <Activity className="h-3.5 w-3.5" /> Mạch chẩn (Tứ chẩn)
              </h5>

              <div className="space-y-2.5 rounded-xl border border-slate-200/50 bg-slate-50 p-4 text-xs shadow-2xs">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div>
                    <span className="block font-bold text-slate-800">
                      Mạch tả(Trái)
                    </span>
                    <span className="text-slate-650 text-[11px]">
                      {activeVisit.pulseDiagnosis.ta || "Chưa bắt mạch"}
                    </span>
                  </div>
                  <div>
                    <span className="block font-bold text-slate-800">
                      Mạch Hữu(Phải)
                    </span>
                    <span className="text-slate-650 text-[11px]">
                      {activeVisit.pulseDiagnosis.huu || "Chưa bắt mạch"}
                    </span>
                  </div>
                  <div>
                    <span className="block font-bold text-slate-800">
                      Thiệt chẩn(Lưỡi)
                    </span>
                    <span className="text-slate-650 text-[11px]">
                      {activeVisit.pulseDiagnosis.bung || "Chưa ấn chẩn"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div id="herbs-prescription-block" className="space-y-3">
              <h5 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#1b5e3a] uppercase">
                <Leaf className="h-3.5 w-3.5 text-lime-600" /> Đơn thuốc & thảo
                dược Đông Y
              </h5>

              {(activeVisit.prescriptions ?? []).map((rx, index) => (
                <div
                  key={index}
                  className="space-y-4 rounded-xl border border-amber-200/50 bg-amber-50/40 p-4 text-xs shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                    <div>
                      <span className="text-sm font-extrabold tracking-tight text-amber-900">
                        {rx.formula || `Bài ${index + 1}`}
                      </span>
                      {rx.dosage && (
                        <span className="ml-2 rounded border border-emerald-100 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                          {rx.dosage}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          printSlip(
                            buildPrescriptionSlipData({
                              patientName: activePatient.name,
                              nationalId: activePatient.nationalId,
                              birthDate: activePatient.birthDate,
                              gender: activePatient.gender,
                              address: activePatient.address,
                              phone: activePatient.phone,
                              formula: rx.formula,
                              dosage: rx.dosage,
                              usageMethod: rx.usageMethod,
                              usageMethodNames,
                              doseCount: rx.doseCount,
                              herbs: rx.herbs,
                              doctorName: activeVisit.doctor,
                              visitDate: activeVisit.date,
                            })
                          )
                        }
                        disabled={rx.herbs.length === 0}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        In đơn thuốc
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => setSavingRx(rx)}
                        disabled={rx.herbs.length === 0}
                      >
                        Lưu công thức
                      </Button>
                    </div>
                  </div>
                  <HerbPrescriptionTable
                    herbs={rx.herbs}
                    doseCount={rx.doseCount}
                    usageMethod={rx.usageMethod}
                    preparationFee={rx.preparationFee}
                    emptyMessage="Không có đơn thuốc kê cho bài này."
                  />
                </div>
              ))}

              {canReport ? (
                <div
                  id="pharmacy-report-cta"
                  className="rounded-xl border-2 border-dashed border-emerald-300/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 p-4 shadow-sm"
                >
                  <div className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      {activePharmacyOrder ? (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-emerald-900">
                              Đơn đã báo cho dược sĩ
                            </span>
                            <PharmacyOrderStatusBadge
                              status={activePharmacyOrder.status}
                            />
                          </div>
                          <ul className="space-y-0.5 text-xs text-slate-700">
                            {activePharmacyOrder.items.map((item) => (
                              <li key={item.itemId}>
                                <span className="font-semibold">
                                  {item.formula}
                                </span>
                                {": "}
                                {item.currentStep
                                  ? `đang ${PHARMACY_STEP_LABEL[item.currentStep].toLowerCase()}`
                                  : "đã giao khách"}
                              </li>
                            ))}
                          </ul>
                          <p className="text-xs leading-relaxed text-slate-600">
                            Dược sĩ xử lý theo đơn đã chốt lúc{" "}
                            {formatDatetimeVi(activePharmacyOrder.reportedAt)}.
                            Nếu sửa đơn trong lần khám, phòng dược sẽ thấy cảnh
                            báo "BS đã sửa đơn" trên phiếu.
                          </p>
                          {activePharmacyOrder.visitChangedAt ? (
                            <p className="text-xs font-medium text-red-700">
                              Đơn đã sửa sau khi báo — chờ phòng dược xem lại.
                            </p>
                          ) : null}
                          <StockWarningsBanner
                            warnings={activePharmacyOrder.stockWarnings}
                          />
                          {activePharmacyOrder.status !== "SHIPPED" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-red-200 text-red-700 hover:bg-red-50"
                              onClick={() => setCancelOrderOpen(true)}
                            >
                              Hủy phiếu dược
                            </Button>
                          ) : null}
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-bold text-emerald-900">
                            Gửi đơn cho dược sĩ đóng gói &amp; gửi khách
                          </p>
                          <p className="text-xs leading-relaxed text-slate-600">
                            Sau khi bác sĩ kê xong, bấm báo đơn để dược sĩ nhận
                            phiếu, cân đong thuốc và gói gửi cho khách (giao tận
                            nơi hoặc tại quầy). Mỗi lần khám chỉ báo một phiếu
                            cho toàn bộ các bài thuốc bên trên.
                          </p>
                          {!hasHerbs ? (
                            <p className="text-xs font-medium text-amber-800">
                              Cần có ít nhất một vị thuốc trong đơn mới báo
                              được.
                            </p>
                          ) : null}
                          <Button
                            type="button"
                            size="lg"
                            className="mt-1 h-10 w-full gap-2 bg-emerald-700 font-semibold shadow-md hover:bg-emerald-800 sm:w-auto sm:min-w-[240px]"
                            disabled={!hasHerbs || reportMutation.isPending}
                            onClick={() => {
                              setShippingAddress(activePatient.address ?? "")
                              setConfirmReportOpen(true)
                            }}
                          >
                            {reportMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Pill className="h-4 w-4" />
                            )}
                            Báo đơn cho dược sĩ
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {activeVisit.labResults && (
              <div id="lab-results-block" className="space-y-2">
                <h5 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#1b5e3a] uppercase">
                  Chẩn đoán
                </h5>
                <div className="rounded-xl border border-slate-200/50 bg-slate-50 p-4 text-xs leading-relaxed whitespace-pre-wrap text-slate-700 shadow-2xs">
                  {activeVisit.labResults}
                </div>
              </div>
            )}
            {/* Hiển thị chỉ định trị liệu */}
            {(activeVisit.indications?.length ?? 0) > 0 && (
              <div id="indications-block" className="space-y-2">
                <h5 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#1b5e3a] uppercase">
                  <Stethoscope className="h-3.5 w-3.5" /> Chỉ định trị liệu
                </h5>
                <ul className="divide-y divide-slate-200/60 rounded-xl border border-slate-200/50 bg-slate-50 text-xs shadow-2xs">
                  {activeVisit.indications?.map((item, index) => (
                    <li
                      key={item.id ?? index}
                      className="flex items-start justify-between gap-3 px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-800">
                          {item.serviceName}
                        </span>
                        <span className="text-slate-500">
                          {" "}
                          · {item.sessionCount} buổi
                          {item.minutes ? ` · ${item.minutes} phút` : ""}
                          {item.acupoints ? ` · ${item.acupoints}` : ""}
                        </span>
                        {item.status === "DECLINED" && item.declineReason ? (
                          <p className="text-slate-500">
                            Lý do: {item.declineReason}
                          </p>
                        ) : item.note ? (
                          <p className="text-slate-500">{item.note}</p>
                        ) : null}
                      </div>
                      <Badge
                        variant={
                          item.status === "ACCEPTED"
                            ? "default"
                            : item.status === "DECLINED"
                              ? "secondary"
                              : "outline"
                        }
                        className="shrink-0 px-1.5 text-[10px]"
                      >
                        {INDICATION_STATUS_LABEL[item.status ?? "PENDING"]}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div id="clinical-pictures" className="space-y-2">
              <h5 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#1b5e3a] uppercase">
                <Eye className="text-indigo-650 h-3.5 w-3.5" /> Hình ảnh lâm
                sàng
              </h5>

              {clinicalImageError && (
                <p className="text-xs text-red-600">{clinicalImageError}</p>
              )}

              <div className="space-y-3">
                {CLINICAL_IMAGE_SECTIONS.map((category) => (
                  <ClinicalImageZone
                    key={category}
                    category={category}
                    sectionLabel={CLINICAL_IMAGE_CATEGORY_LABELS[category]}
                    images={imagesByCategory[category]}
                    isUploading={isClinicalImageBusy}
                    onUpload={handleClinicalImageUpload}
                    onDelete={handleClinicalImageDelete}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <SaveFormulaDialog
        open={savingRx != null}
        onOpenChange={(open) => {
          if (!open) setSavingRx(null)
        }}
        formula={savingRx?.formula ?? ""}
        dosage={savingRx?.dosage ?? ""}
        herbs={savingRx?.herbs ?? []}
      />

      {cancelOrderOpen ? (
        <CancelPharmacyOrderDialog
          open
          onOpenChange={setCancelOrderOpen}
          description="Phòng dược sẽ thấy phiếu bị hủy kèm lý do. Dòng tiền thuốc bên Thanh toán cũng bị hủy."
          loading={cancelOrderMutation.isPending}
          onConfirm={(reason) => {
            if (!patientId || !activeVisit?.id) return
            cancelOrderMutation.mutate(
              { patientId, visitId: activeVisit.id, reason },
              { onSuccess: () => setCancelOrderOpen(false) }
            )
          }}
        />
      ) : null}

      <DialogCommon
        open={confirmReportOpen}
        onOpenChange={setConfirmReportOpen}
        title="Báo đơn cho dược sĩ?"
        submitText="Xác nhận"
        loading={reportMutation.isPending}
        onSubmit={() => {
          if (!patientId || !activeVisit?.id) return
          reportMutation.mutate(
            {
              patientId,
              visitId: activeVisit.id,
              address: shippingAddress.trim() || undefined,
            },
            { onSuccess: () => setConfirmReportOpen(false) }
          )
        }}
      >
        <div className="space-y-3 text-sm">
          <p>
            Dược sĩ xử lý theo đơn tại thời điểm báo. Sửa đơn sau đó không đổi
            nội dung phiếu, nhưng phòng dược sẽ được cảnh báo để xem lại.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="pharmacy-shipping-address">Địa chỉ gửi thuốc</Label>
            <Textarea
              id="pharmacy-shipping-address"
              rows={2}
              maxLength={500}
              placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
            />
            {!shippingAddress.trim() ? (
              <p className="text-xs text-amber-800">
                Chưa có địa chỉ: bỏ trống nếu khách nhận tại quầy.
              </p>
            ) : !activePatient.address?.trim() ? (
              <p className="text-xs text-slate-500">
                Địa chỉ này sẽ được lưu vào hồ sơ bệnh nhân.
              </p>
            ) : null}
          </div>
        </div>
      </DialogCommon>
    </section>
  )
}
