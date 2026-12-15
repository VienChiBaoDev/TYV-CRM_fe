import { Check, ImagePlus, Loader2, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import Lightbox from "yet-another-react-lightbox"
import Zoom from "yet-another-react-lightbox/plugins/zoom"
import "yet-another-react-lightbox/styles.css"

import { HerbPrescriptionTable } from "@/app/medical-records/components/HerbPrescriptionTable"
import { MultiSelect } from "@/components/FieldCustom/MultiSelect"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PERMISSIONS } from "@/constants/permissions"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth-store"
import {
  PHARMACY_STEP_LABEL,
  PHARMACY_STEP_STATE_LABEL,
  type PharmacyStepState,
} from "../constants/pharmacy-steps"
import { useSubmitPharmacyStepMutation } from "../hooks/use-pharmacy-order-mutations"
import type {
  PharmacyItemDetail,
  PharmacyOrderDetail,
  PharmacyStepResult,
} from "../services/pharmacy-order-api"
import {
  mapSnapshotHerbs,
  snapshotUsageMethod,
} from "../utils/map-snapshot-herbs"

const MAX_FILES = 10
const MAX_FILE_BYTES = 10 * 1024 * 1024

const STATE_DOT: Record<PharmacyStepState, string> = {
  DONE: "border-emerald-600 bg-emerald-600 text-white",
  TODO: "border-sky-600 bg-white text-sky-700 ring-4 ring-sky-100",
  LOCKED: "border-slate-300 bg-white text-slate-400",
}

function StepIcon({ state, index }: { state: PharmacyStepState; index: number }) {
  if (state === "DONE") return <Check className="h-3.5 w-3.5" />
  return <span className="text-[11px] font-bold">{index + 1}</span>
}

function PharmacyStepper({
  item,
  selected,
  onSelect,
}: {
  item: PharmacyItemDetail
  selected: number
  onSelect: (index: number) => void
}) {
  return (
    <ol className="flex items-start overflow-x-auto pb-1">
      {item.steps.map((step, index) => (
        <li key={step.code} className="flex min-w-[88px] flex-1 items-start">
          <button
            type="button"
            disabled={step.state === "LOCKED"}
            onClick={() => onSelect(index)}
            aria-current={selected === index ? "step" : undefined}
            aria-label={`${PHARMACY_STEP_LABEL[step.code]}: ${PHARMACY_STEP_STATE_LABEL[step.state]}`}
            className="group flex w-full flex-col items-center gap-1 disabled:cursor-not-allowed"
          >
            <span className="flex w-full items-center">
              <span
                className={cn(
                  "h-0.5 flex-1",
                  index === 0 ? "invisible" : "bg-slate-200",
                  index > 0 && item.steps[index - 1].state === "DONE" && "bg-emerald-500"
                )}
              />
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2",
                  STATE_DOT[step.state],
                  selected === index && "outline outline-2 outline-offset-2 outline-slate-400"
                )}
              >
                <StepIcon state={step.state} index={index} />
              </span>
              <span
                className={cn(
                  "h-0.5 flex-1",
                  index === item.steps.length - 1 ? "invisible" : "bg-slate-200",
                  step.state === "DONE" && "bg-emerald-500"
                )}
              />
            </span>
            <span
              className={cn(
                "text-center text-[11px] leading-tight font-semibold",
                step.state === "LOCKED" ? "text-slate-400" : "text-slate-700"
              )}
            >
              {PHARMACY_STEP_LABEL[step.code]}
            </span>
            <span className="text-[10px] text-slate-500">
              {PHARMACY_STEP_STATE_LABEL[step.state]}
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

function ImageGrid({ urls, alt }: { urls: string[]; alt: string }) {
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {urls.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setIndex(i)}
            className="aspect-square overflow-hidden rounded-md border border-slate-200"
            aria-label={`Xem ảnh ${i + 1}`}
          >
            <img
              src={url}
              alt={alt}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>
        ))}
      </div>
      <Lightbox
        open={index !== null}
        close={() => setIndex(null)}
        index={index ?? 0}
        slides={urls.map((src) => ({ src }))}
        plugins={[Zoom]}
      />
    </>
  )
}

function ResultCard({ result }: { result: PharmacyStepResult }) {
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-700">
          {result.performers.map((p) => p.fullName).join(", ")}
        </span>
        <span className="text-slate-500">
          Hoàn thành {formatDatetimeVi(result.submittedAt)}
        </span>
      </div>
      {result.note ? <p className="text-slate-600">Ghi chú: {result.note}</p> : null}
      <ImageGrid
        urls={result.images.map((img) => img.imageUrl)}
        alt="Ảnh minh chứng bước"
      />
    </div>
  )
}

function SubmitStepForm({
  order,
  item,
  onUpdated,
}: {
  order: PharmacyOrderDetail
  item: PharmacyItemDetail
  onUpdated?: (order: PharmacyOrderDetail) => void
}) {
  const currentUserId = useAuthStore((state) => state.user?.id)
  const { staffOptions } = useStaffPickerOptions()
  const mutation = useSubmitPharmacyStepMutation()
  const [performerIds, setPerformerIds] = useState<string[]>(
    currentUserId ? [currentUserId] : []
  )
  const [note, setNote] = useState("")
  const [files, setFiles] = useState<{ file: File; url: string }[]>([])
  const [fileError, setFileError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filesRef = useRef(files)
  useEffect(() => {
    filesRef.current = files
  }, [files])
  useEffect(
    () => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.url)),
    []
  )

  const options = useMemo(
    () => staffOptions.map((s) => ({ value: s.id, label: s.fullName })),
    [staffOptions]
  )

  const addFiles = (list: FileList | null) => {
    const picked = Array.from(list ?? [])
    const valid = picked.filter(
      (f) => f.type.startsWith("image/") && f.size <= MAX_FILE_BYTES
    )
    setFileError(
      valid.length < picked.length ? "Chỉ nhận ảnh, tối đa 10MB mỗi ảnh." : null
    )
    setFiles((prev) =>
      [...prev, ...valid.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(
        0,
        MAX_FILES
      )
    )
  }

  const removeFile = (url: string) => {
    URL.revokeObjectURL(url)
    setFiles((prev) => prev.filter((f) => f.url !== url))
  }

  const canSubmit =
    performerIds.length > 0 && files.length > 0 && !mutation.isPending

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label>Người thực hiện</Label>
        <MultiSelect
          options={options}
          value={performerIds}
          onChange={setPerformerIds}
          placeholder="Chọn người thực hiện"
          searchPlaceholder="Tìm nhân sự..."
        />
      </div>

      <div className="space-y-1.5">
        <Label>Ảnh minh chứng (ít nhất 1)</Label>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {files.map((f) => (
            <div
              key={f.url}
              className="relative aspect-square overflow-hidden rounded-md border border-slate-200"
            >
              <img src={f.url} alt={f.file.name} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeFile(f.url)}
                className="absolute top-1 right-1 rounded-full bg-red-600 p-0.5 text-white hover:bg-red-700"
                aria-label={`Bỏ ảnh ${f.file.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {files.length < MAX_FILES ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                addFiles(e.dataTransfer.files)
              }}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-slate-300 text-slate-500 hover:border-emerald-400 hover:bg-emerald-50/40"
            >
              <ImagePlus className="h-5 w-5" />
              <span className="text-[10px]">Thêm ảnh</span>
            </button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ""
          }}
        />
        {fileError ? <p className="text-xs text-red-600">{fileError}</p> : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`step-note-${item.itemId}`}>Ghi chú</Label>
        <Textarea
          id={`step-note-${item.itemId}`}
          rows={2}
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        {!canSubmit && !mutation.isPending ? (
          <span className="text-xs text-slate-500">
            Cần ít nhất 1 người thực hiện và 1 ảnh
          </span>
        ) : null}
        <Button
          disabled={!canSubmit}
          onClick={() =>
            mutation.mutate(
              {
                id: order.id,
                itemId: item.itemId,
                performerIds,
                note: note.trim() || undefined,
                files: files.map((f) => f.file),
              },
              { onSuccess: (data) => onUpdated?.(data) }
            )
          }
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Hoàn thành bước
        </Button>
      </div>
    </div>
  )
}

/** Một bài thuốc: thanh bước + nội dung bước đang chọn + bảng vị thuốc. Đặt key = `${itemId}-${currentStep}`. */
export function PharmacyItemPanel({
  order,
  item,
  canAct,
  onUpdated,
}: {
  order: PharmacyOrderDetail
  item: PharmacyItemDetail
  /** Phiếu còn đang xử lý (chưa giao / chưa hủy) */
  canAct: boolean
  onUpdated?: (order: PharmacyOrderDetail) => void
}) {
  const canFulfill = useCan(PERMISSIONS.PHARMACY_FULFILL)
  const currentIndex =
    item.currentStep === null
      ? item.steps.length - 1
      : item.steps.findIndex((s) => s.code === item.currentStep)
  // Nơi dùng đặt key theo bước hiện tại → sang bước mới thì chọn lại bước đó
  const [selected, setSelected] = useState(currentIndex)

  const step = item.steps[selected]
  const rx = order.snapshot.prescriptions[item.prescriptionIndex]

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
              {item.completedAt ? ` lúc ${formatDatetimeVi(item.completedAt)}` : ""}.
            </p>
          ) : null}

          {step?.result ? <ResultCard result={step.result} /> : null}

          {step?.state === "TODO" ? (
            canAct && canFulfill ? (
              <SubmitStepForm order={order} item={item} onUpdated={onUpdated} />
            ) : (
              <p className="text-xs text-slate-500">Chưa hoàn thành.</p>
            )
          ) : null}
        </section>

        {rx ? (
          <section className="space-y-2">
            <h4 className="text-sm font-bold text-amber-900">
              {item.formula}
              {rx.dosage ? (
                <span className="ml-2 font-mono text-[10px] font-semibold text-emerald-800">
                  {rx.dosage}
                </span>
              ) : null}
            </h4>
            <HerbPrescriptionTable
              herbs={mapSnapshotHerbs(rx.herbs)}
              doseCount={rx.doseCount}
              usageMethod={snapshotUsageMethod(rx)}
              preparationFee={rx.preparationFee}
              compact
            />
          </section>
        ) : null}
      </div>
    </div>
  )
}
