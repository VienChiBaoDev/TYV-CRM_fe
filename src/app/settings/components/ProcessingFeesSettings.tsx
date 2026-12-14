import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { DEFAULT_HERB_USAGE_METHOD } from "@/app/medical-records/constants/herb-usage-method"
import { MoneyInput } from "@/components/FieldCustom/MoneyInput"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"

import {
  processingFeeKeys,
  processingFeesQueryOptions,
} from "../queries/processing-fee-query"
import {
  createProcessingFee,
  deleteProcessingFee,
  updateProcessingFee,
  updateProcessingFeeAmounts,
  type ProcessingFee,
} from "../services/processing-fee-api"

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message[0]
    if (typeof message === "string") return message
  }
  return fallback
}

/** Hộp thoại thêm cách dùng mới, hoặc đổi tên cách dùng đã có. */
function UsageMethodDialog({
  editing,
  open,
  onOpenChange,
}: {
  /** null = thêm mới */
  editing: ProcessingFee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(editing?.name ?? "")
  const [fee, setFee] = useState(0)

  const mutation = useMutation({
    mutationFn: () =>
      editing
        ? updateProcessingFee(editing.usageMethod, { name: name.trim() })
        : createProcessingFee({ name: name.trim(), fee }),
    onSuccess: (next) => {
      queryClient.setQueryData(processingFeeKeys.all, next)
      toast.success(editing ? "Đã đổi tên cách dùng" : "Đã thêm cách dùng")
      onOpenChange(false)
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không lưu được")),
  })

  const canSave = name.trim().length > 0 && !mutation.isPending

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Đổi tên cách dùng" : "Thêm cách dùng"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Đơn thuốc đã kê vẫn giữ nguyên cách dùng, chỉ tên hiển thị đổi."
              : "Cách dùng mới sẽ xuất hiện trong ô chọn khi kê đơn thuốc."}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (canSave) mutation.mutate()
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="usage-method-name">Tên cách dùng *</Label>
            <Input
              id="usage-method-name"
              value={name}
              maxLength={100}
              autoFocus
              placeholder="VD: Tán bột"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          {editing ? null : (
            <div className="space-y-1.5">
              <Label htmlFor="usage-method-fee">Chi phí (đ)</Label>
              <MoneyInput
                id="usage-method-fee"
                min={0}
                max={1_000_000_000}
                value={fee}
                onChange={setFee}
              />
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={!canSave}>
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Lưu"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type Draft = Record<string, number>

export function ProcessingFeesSettings() {
  const queryClient = useQueryClient()
  const {
    data: methods,
    isLoading,
    isError,
  } = useQuery(processingFeesQueryOptions())
  // Chỉ lưu ô chi phí đã sửa; ô chưa sửa lấy từ dữ liệu đã lưu
  const [draft, setDraft] = useState<Draft>({})
  const [dialog, setDialog] = useState<{
    editing: ProcessingFee | null
  } | null>(null)
  const [deleting, setDeleting] = useState<ProcessingFee | null>(null)

  const list = methods ?? []
  const current = (item: ProcessingFee): number =>
    draft[item.usageMethod] ?? item.fee
  const dirtyItems = list.filter((item) => current(item) !== item.fee)

  const replaceList = (next: ProcessingFee[]) =>
    queryClient.setQueryData(processingFeeKeys.all, next)

  const saveFees = useMutation({
    mutationFn: () =>
      updateProcessingFeeAmounts(
        dirtyItems.map((item) => ({
          usageMethod: item.usageMethod,
          fee: current(item),
        }))
      ),
    onSuccess: (next) => {
      replaceList(next)
      setDraft({})
      toast.success("Đã lưu chi phí xử lý thuốc")
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "Không lưu được chi phí")),
  })

  const toggleActive = useMutation({
    mutationFn: (item: ProcessingFee) =>
      updateProcessingFee(item.usageMethod, { isActive: !item.isActive }),
    onSuccess: replaceList,
    onError: (error) =>
      toast.error(getErrorMessage(error, "Không đổi được trạng thái")),
  })

  const remove = useMutation({
    mutationFn: (item: ProcessingFee) => deleteProcessingFee(item.usageMethod),
    onSuccess: (next) => {
      replaceList(next)
      setDeleting(null)
      toast.success("Đã xóa cách dùng")
    },
    onError: (error) => {
      setDeleting(null)
      toast.error(getErrorMessage(error, "Không xóa được cách dùng"))
    },
  })

  const busy = saveFees.isPending || toggleActive.isPending

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="text-sm text-slate-500">
          Cách dùng thuốc và chi phí xử lý tương ứng. Khi bác sĩ chọn cách dùng
          trong đơn thuốc, ô Phí được điền sẵn theo bảng này (vẫn sửa tay được
          cho từng đơn). Đơn đã lưu không bị đổi giá.
        </p>
        <Button
          className="shrink-0 gap-1.5"
          onClick={() => setDialog({ editing: null })}
        >
          <Plus className="h-4 w-4" /> Thêm cách dùng
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-2.5">Cách dùng</th>
              <th className="px-4 py-2.5 text-right">Chi phí (đ)</th>
              <th className="px-4 py-2.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              [0, 1, 2, 3].map((row) => (
                <tr key={row} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="ml-auto h-8 w-32" />
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-8 text-center text-sm text-red-600"
                >
                  Không tải được danh sách cách dùng. Vui lòng thử lại.
                </td>
              </tr>
            ) : (
              list.map((item) => {
                const isDefault = item.usageMethod === DEFAULT_HERB_USAGE_METHOD
                return (
                  <tr
                    key={item.usageMethod}
                    className="border-t border-slate-100"
                  >
                    <td className="px-4 py-3">
                      <span
                        className={
                          item.isActive
                            ? "font-medium text-slate-800"
                            : "font-medium text-slate-400"
                        }
                      >
                        {item.name}
                      </span>
                      {isDefault ? (
                        <Badge variant="outline" className="ml-2 text-[10px]">
                          Mặc định
                        </Badge>
                      ) : null}
                      {!item.isActive ? (
                        <Badge
                          variant="outline"
                          className="ml-2 text-[10px] text-slate-500"
                        >
                          Đang tắt
                        </Badge>
                      ) : null}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <MoneyInput
                        aria-label={`Chi phí xử lý thuốc ${item.name}`}
                        min={0}
                        max={1_000_000_000}
                        value={current(item)}
                        onChange={(next) =>
                          setDraft((prev) => ({
                            ...prev,
                            [item.usageMethod]: next,
                          }))
                        }
                        className="ml-auto h-9 w-40 text-right"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Đổi tên ${item.name}`}
                          onClick={() => setDialog({ editing: item })}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {isDefault ? null : (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs"
                              disabled={busy}
                              onClick={() => toggleActive.mutate(item)}
                            >
                              {item.isActive ? "Tắt" : "Bật"}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Xóa ${item.name}`}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => setDeleting(item)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => setDraft({})}
          disabled={dirtyItems.length === 0 || busy}
        >
          Hoàn tác
        </Button>
        <Button
          onClick={() => saveFees.mutate()}
          disabled={dirtyItems.length === 0 || busy || isLoading || isError}
        >
          {saveFees.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Lưu chi phí"
          )}
        </Button>
      </div>

      {dialog ? (
        <UsageMethodDialog
          key={dialog.editing?.usageMethod ?? "new"}
          editing={dialog.editing}
          open
          onOpenChange={(open) => !open && setDialog(null)}
        />
      ) : null}

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => !open && !remove.isPending && setDeleting(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Xóa cách dùng?</DialogTitle>
            <DialogDescription>
              "{deleting?.name}" sẽ bị xóa khỏi danh sách. Nếu đã có đơn thuốc
              dùng cách này thì không xóa được, bạn có thể dùng nút Tắt để ẩn
              khỏi ô chọn.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleting(null)}
              disabled={remove.isPending}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => deleting && remove.mutate(deleting)}
            >
              {remove.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Xóa"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
