import { useQuery } from "@tanstack/react-query"
import { ImagePlus, Loader2, Printer, X } from "lucide-react"
import { useRef, useState } from "react"

import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Button } from "@/components/ui/button"
import { formatDatetimeVi } from "@/lib/date-vi"
import {
  useDeleteStockTransferMutation,
  usePostStockTransferMutation,
  useUploadTransferImagesMutation,
} from "../hooks/use-inventory-mutations"
import { stockTransferQueryOptions } from "../queries/inventory-query"
import { printTransferSlip } from "./print-transfer-slip"
import { StatusBadge } from "./StatusBadge"
import { TransferSlipPrintSheet } from "./TransferSlip"

const MAX_FILE_BYTES = 10 * 1024 * 1024

interface TransferDetailDialogProps {
  transferId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TransferDetailDialog({
  transferId,
  open,
  onOpenChange,
}: TransferDetailDialogProps) {
  const { data, isLoading } = useQuery(stockTransferQueryOptions(transferId))
  const uploadMutation = useUploadTransferImagesMutation()
  const postMutation = usePostStockTransferMutation()
  const deleteMutation = useDeleteStockTransferMutation()
  const [fileError, setFileError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const isDraft = data?.status === "DRAFT"

  const pickFiles = (list: FileList | null) => {
    if (!transferId) return
    const picked = Array.from(list ?? [])
    const valid = picked.filter(
      (file) => file.type.startsWith("image/") && file.size <= MAX_FILE_BYTES
    )
    setFileError(
      valid.length < picked.length ? "Chỉ nhận ảnh, tối đa 10MB mỗi ảnh." : null
    )
    if (valid.length === 0) return
    uploadMutation.mutate({ id: transferId, files: valid })
  }

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title="Phiếu xuất kho"
      description={
        data
          ? `${data.fromLocation.name} → ${data.toLocation.name}`
          : undefined
      }
      hideFooter
      contentClassName="max-w-2xl"
    >
      {isLoading || !data ? (
        <p className="text-sm text-slate-500">Đang tải phiếu...</p>
      ) : (
        <div className="space-y-4">
          <TransferSlipPrintSheet transfer={data} />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <StatusBadge tone={isDraft ? "warning" : "ok"}>
              {isDraft ? "Nháp" : "Đã xuất"}
            </StatusBadge>
            <span className="text-slate-500">
              Tạo {formatDatetimeVi(new Date(data.createdAt))} ·{" "}
              {data.createdByName}
            </span>
            {data.postedAt ? (
              <span className="text-slate-500">
                Xuất {formatDatetimeVi(new Date(data.postedAt))} ·{" "}
                {data.postedByName}
              </span>
            ) : null}
          </div>
          {data.note ? (
            <p className="text-sm text-slate-600">{data.note}</p>
          ) : null}
          <ul className="space-y-1 text-sm">
            {data.lines.map((line) => (
              <li key={line.id}>
                {line.medicineName} · {line.lotNumber} ·{" "}
                {line.quantity.toLocaleString("vi-VN")} {line.unit}
              </li>
            ))}
          </ul>
          <div className="space-y-2">
            <p className="text-sm font-medium">Ảnh ký / scan</p>
            <div className="flex flex-wrap gap-2">
              {data.images.map((image) => (
                <a
                  key={image.id}
                  href={image.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block h-20 w-20 overflow-hidden rounded border"
                >
                  <img
                    src={image.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </a>
              ))}
            </div>
            {isDraft ? (
              <div className="space-y-1">
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    pickFiles(event.target.files)
                    event.target.value = ""
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadMutation.isPending}
                  onClick={() => inputRef.current?.click()}
                >
                  {uploadMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                  Tải ảnh
                </Button>
                {fileError ? (
                  <p className="text-xs text-red-600">{fileError}</p>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={printTransferSlip}>
              <Printer className="h-4 w-4" />
              In phiếu
            </Button>
            {isDraft ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-red-600"
                  disabled={deleteMutation.isPending}
                  onClick={() =>
                    deleteMutation.mutate(data.id, {
                      onSuccess: () => onOpenChange(false),
                    })
                  }
                >
                  <X className="h-4 w-4" />
                  Huỷ nháp
                </Button>
                <Button
                  type="button"
                  disabled={postMutation.isPending || data.images.length < 1}
                  onClick={() => postMutation.mutate(data.id)}
                >
                  {postMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Xuất kho
                </Button>
              </>
            ) : null}
          </div>
        </div>
      )}
    </DialogCommon>
  )
}
