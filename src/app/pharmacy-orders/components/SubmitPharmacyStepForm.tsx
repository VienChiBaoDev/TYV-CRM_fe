import { ImagePlus, Loader2, X } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { MultiSelect } from "@/components/FieldCustom/MultiSelect"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { useAuthStore } from "@/stores/auth-store"
import { useSubmitPharmacyStepMutation } from "../hooks/use-pharmacy-order-mutations"
import type {
  PharmacyItemDetail,
  PharmacyOrderDetail,
} from "../services/pharmacy-order-api"

const MAX_FILES = 10
const MAX_FILE_BYTES = 10 * 1024 * 1024

interface SubmitPharmacyStepFormProps {
  order: PharmacyOrderDetail
  item: PharmacyItemDetail
  onUpdated?: (order: PharmacyOrderDetail) => void
  lotPicks?: { herbIndex: number; lotIds: string[] }[]
  lotsReady?: boolean
}

export function SubmitPharmacyStepForm({
  order,
  item,
  onUpdated,
  lotPicks,
  lotsReady,
}: SubmitPharmacyStepFormProps) {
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
      [
        ...prev,
        ...valid.map((file) => ({ file, url: URL.createObjectURL(file) })),
      ].slice(0, MAX_FILES)
    )
  }

  const removeFile = (url: string) => {
    URL.revokeObjectURL(url)
    setFiles((prev) => prev.filter((f) => f.url !== url))
  }

  const picksOk = lotsReady !== false
  const canSubmit =
    performerIds.length > 0 &&
    files.length > 0 &&
    picksOk &&
    !mutation.isPending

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
              <img
                src={f.url}
                alt={f.file.name}
                className="h-full w-full object-cover"
              />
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
            {!picksOk
              ? "Chọn lô cho từng vị trong danh mục"
              : "Cần ít nhất 1 người thực hiện và 1 ảnh"}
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
                lotPicks,
              },
              { onSuccess: (data) => onUpdated?.(data) }
            )
          }
        >
          {mutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : null}
          Hoàn thành bước
        </Button>
      </div>
    </div>
  )
}
