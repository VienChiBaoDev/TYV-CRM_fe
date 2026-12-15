import { FormDate } from "@/components/FieldCustom/FormDate"
import {
  FormSelect,
  type FormSelectOption,
} from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormField } from "@/components/ui/form"
import type { ConsumableOptionApi } from "@/app/consumables/services/consumable-api"
import type { TreatmentServiceItem } from "@/app/medical-records/mappers/map-patient-service-to-treatment-item"
import type {
  TreatmentFormInput,
  TreatmentFormValues,
} from "@/app/medical-records/schemas/treatment-form"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"
import type { UseFieldArrayReturn, UseFormReturn } from "react-hook-form"
import { useWatch } from "react-hook-form"
import {
  fieldClassName,
  INFO_TABS,
  labelClassName,
  PRE_PROCEDURE_CHECKLIST,
} from "./treatment-action.constants"
import { buildSessionSteps } from "./treatment-session-steps"
import { NeedleSessionTools } from "./NeedleSessionTools"
import { TreatmentPostSessionSection } from "./TreatmentPostSessionSection"
import type {
  TreatmentSessionConsumableApi,
  TreatmentSessionImageApi,
  TreatmentSessionListApi,
} from "../../interfaces/patient-treatment-api"
import { TreatmentSessionConsumablesZone } from "./TreatmentSessionConsumablesZone"
import {
  type PendingSessionImage,
  TreatmentSessionImageZone,
} from "./TreatmentSessionImageZone"

interface TreatmentActionFormPanelProps {
  form: UseFormReturn<TreatmentFormInput, unknown, TreatmentFormValues>
  infoTab: string
  detailTreatment: TreatmentServiceItem | undefined
  maxAllowedSession: number
  indication?: TreatmentSessionListApi["service"]["indication"]
  doctorOptions: FormSelectOption[]
  staffSelectOptions: FormSelectOption[]
  isSubmitting: boolean
  onClose: () => void
  onClearDetail: () => void
  onPickSession: (step: number) => void
  onFinish: () => void
  sessionImages: TreatmentSessionImageApi[]
  isImageUploading: boolean
  isImageDeleting: boolean
  pendingImages: PendingSessionImage[]
  onRemovePendingImage: (url: string) => void
  onImageUpload: (file: File) => void
  onImageDelete: (imageId: string) => void
  consumableOptions: ConsumableOptionApi[]
  consumableFieldArray: UseFieldArrayReturn<TreatmentFormInput, "consumables">
  savedConsumables: TreatmentSessionConsumableApi[]
  hasConsumables: boolean
}

export default function TreatmentActionFormPanel({
  form,
  infoTab,
  detailTreatment,
  maxAllowedSession,
  indication,
  doctorOptions,
  staffSelectOptions,
  isSubmitting,
  onClose,
  onClearDetail,
  onPickSession,
  onFinish,
  sessionImages,
  isImageUploading,
  isImageDeleting,
  pendingImages,
  onRemovePendingImage,
  onImageUpload,
  onImageDelete,
  consumableOptions,
  consumableFieldArray,
  savedConsumables,
  hasConsumables,
}: TreatmentActionFormPanelProps) {
  const currentSession = useWatch({
    control: form.control,
    name: "currentSession",
  })

  return (
    <Form {...form}>
      <form onSubmit={onFinish} className="flex flex-col p-5">
        {infoTab === INFO_TABS.INFO ? (
          <div className="flex flex-1 flex-col gap-4">
            {!detailTreatment && (
              <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
                Chọn một dịch vụ bên trái để bắt đầu buổi điều trị
              </p>
            )}
            {/* Chỉ hiện khi đã chọn một dịch vụ, cùng các phần còn lại của buổi */}
            {detailTreatment && indication && (
              <p className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                <strong>Chỉ định của {indication.doctorName}:</strong>{" "}
                {[
                  indication.acupoints && `Huyệt/vùng: ${indication.acupoints}`,
                  indication.minutes && `${indication.minutes} phút/buổi`,
                  indication.note,
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </p>
            )}
            {detailTreatment && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <FormSelect
                  control={form.control}
                  name="doctorId"
                  label="Bác sĩ"
                  placeholder="eg .bác sĩ"
                  options={doctorOptions}
                  labelClassName={labelClassName}
                  triggerClassName={fieldClassName}
                />
                <FormSelect
                  control={form.control}
                  name="ptKtvId"
                  label="PT/KTV"
                  placeholder="eg .pt/ktv"
                  options={staffSelectOptions}
                  labelClassName={labelClassName}
                  triggerClassName={fieldClassName}
                />
                <FormSelect
                  control={form.control}
                  name="professionalSupport"
                  label="Hỗ trợ chuyên môn"
                  placeholder="eg .hỗ trợ chuyên môn"
                  options={staffSelectOptions}
                  labelClassName={labelClassName}
                  triggerClassName={fieldClassName}
                />
                <FormDate
                  control={form.control}
                  name="nextTreatmentDate"
                  label="Ngày điều trị kế tiếp"
                  placeholder="Chọn ngày"
                  labelClassName={labelClassName}
                  className={fieldClassName}
                />
              </div>
            )}

            {/* Thay cho "Nội dung kế tiếp" + "Ghi chú": 2 trường đó vẫn giữ trong form để không xoá dữ liệu cũ khi lưu */}
            {detailTreatment && (
              <FormField
                control={form.control}
                name="checklist"
                render={({ field }) => {
                  const checkedKeys = field.value ?? []
                  const checkedCount = PRE_PROCEDURE_CHECKLIST.filter((item) =>
                    checkedKeys.includes(item.key)
                  ).length
                  const toggle = (key: string, checked: boolean) =>
                    field.onChange(
                      checked
                        ? [...checkedKeys, key]
                        : checkedKeys.filter((value) => value !== key)
                    )

                  return (
                    <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
                      <legend className="sr-only">
                        Checklist trước thủ thuật
                      </legend>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-emerald-900">
                          Checklist trước thủ thuật
                        </h3>
                        <span
                          className={cn(
                            "text-xs font-semibold",
                            checkedCount === PRE_PROCEDURE_CHECKLIST.length
                              ? "text-emerald-700"
                              : "text-slate-500"
                          )}
                        >
                          Đã kiểm {checkedCount}/
                          {PRE_PROCEDURE_CHECKLIST.length}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {PRE_PROCEDURE_CHECKLIST.map((item) => (
                          <label
                            key={item.key}
                            className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                          >
                            <Checkbox
                              checked={checkedKeys.includes(item.key)}
                              onChange={(event) =>
                                toggle(item.key, event.target.checked)
                              }
                            />
                            {item.label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )
                }}
              />
            )}

            {detailTreatment && (
              // key: đổi dịch vụ/buổi thì đếm lại từ đầu
              <NeedleSessionTools
                key={`${detailTreatment.id}-${currentSession}`}
                defaultMinutes={indication?.minutes ?? 25}
              />
            )}

            {detailTreatment && (
              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h3 className="text-sm font-bold tracking-wide text-slate-800 uppercase">
                    {detailTreatment.name}
                  </h3>
                  <button
                    type="button"
                    onClick={onClearDetail}
                    className="shrink-0 rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                    aria-label="Đóng chi tiết điều trị"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mb-2 flex flex-wrap gap-3 text-[10px] text-slate-500">
                  <span>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-600" />
                    Đang chọn
                  </span>
                  <span>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-100 ring-1 ring-emerald-200" />
                    Đã hoàn thành
                  </span>
                  <span>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full border border-slate-200" />
                    Chưa điều trị
                  </span>
                </p>

                <div className="mb-3 flex flex-wrap items-center gap-1.5">
                  {buildSessionSteps(
                    detailTreatment.totalSessions,
                    currentSession
                  ).map((step, index) => {
                    if (step === "ellipsis") {
                      return (
                        <span
                          key={`ellipsis-${index}`}
                          className="px-1 text-xs text-slate-400"
                        >
                          ...
                        </span>
                      )
                    }

                    const isLocked = step > maxAllowedSession
                    const isCurrent = step === currentSession
                    const isCompleted = step <= detailTreatment.completedSession

                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => onPickSession(step)}
                        disabled={isLocked}
                        aria-current={isCurrent ? "step" : undefined}
                        className={cn(
                          "flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-bold transition-all duration-150",
                          "focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none",
                          isLocked
                            ? "cursor-not-allowed border border-slate-100 bg-slate-50 text-slate-300"
                            : "cursor-pointer",
                          !isLocked &&
                            isCurrent &&
                            "border-2 border-emerald-600 bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/20",
                          !isLocked &&
                            !isCurrent &&
                            isCompleted &&
                            "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
                          !isLocked &&
                            !isCurrent &&
                            !isCompleted &&
                            "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700"
                        )}
                      >
                        {step}
                      </button>
                    )
                  })}
                </div>

                <FormTextarea
                  control={form.control}
                  name="treatmentContent"
                  hideLabel
                  placeholder="eg .nội dung điều trị"
                  rows={4}
                  textareaClassName={cn(fieldClassName, "resize-y")}
                />

                <TreatmentSessionImageZone
                  images={sessionImages}
                  pendingImages={pendingImages}
                  onRemovePending={onRemovePendingImage}
                  canUpload={currentSession <= maxAllowedSession}
                  isUploading={isImageUploading}
                  isDeleting={isImageDeleting}
                  onUpload={onImageUpload}
                  onDelete={onImageDelete}
                />

                <TreatmentSessionConsumablesZone
                  control={form.control}
                  fieldArray={consumableFieldArray}
                  options={consumableOptions}
                  savedItems={savedConsumables}
                  hasConsumables={hasConsumables}
                />

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700">
                  <p>
                    <span className="font-bold">Tư vấn</span>{" "}
                    {detailTreatment.consultant}
                  </p>
                  <p>
                    <span className="font-bold">Ngày</span> |{" "}
                    {detailTreatment.date}
                  </p>
                </div>
              </div>
            )}

            {detailTreatment && (
              <TreatmentPostSessionSection
                form={form}
                isSubmitting={isSubmitting}
                onFinish={onFinish}
              />
            )}
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
            Nội dung tab Khác
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="bg-slate-500 text-white hover:bg-slate-600"
          >
            Đóng
          </Button>
        </div>
      </form>
    </Form>
  )
}
