import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import {
  HERB_USAGE_METHOD_OPTIONS,
  type HerbUsageMethod,
} from "@/app/medical-records/constants/herb-usage-method"
import { MoneyInput } from "@/components/FieldCustom/MoneyInput"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import {
  processingFeeKeys,
  processingFeesQueryOptions,
} from "../queries/processing-fee-query"
import {
  updateProcessingFees,
  type ProcessingFee,
} from "../services/processing-fee-api"

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message[0]
    if (typeof message === "string") return message
  }
  return "Không lưu được chi phí xử lý thuốc"
}

type Draft = Partial<Record<HerbUsageMethod, number>>

export function ProcessingFeesSettings() {
  const queryClient = useQueryClient()
  const {
    data: fees,
    isLoading,
    isError,
  } = useQuery(processingFeesQueryOptions())
  // Chỉ lưu ô đã sửa; ô chưa sửa lấy từ dữ liệu đã lưu
  const [draft, setDraft] = useState<Draft>({})

  const saved = (method: HerbUsageMethod): number =>
    fees?.find((item) => item.usageMethod === method)?.fee ?? 0
  const current = (method: HerbUsageMethod): number =>
    draft[method] ?? saved(method)
  const isDirty = HERB_USAGE_METHOD_OPTIONS.some(
    (option) => current(option.value) !== saved(option.value)
  )

  const mutation = useMutation({
    mutationFn: (payload: ProcessingFee[]) => updateProcessingFees(payload),
    onSuccess: (next) => {
      queryClient.setQueryData(processingFeeKeys.all, next)
      setDraft({})
      toast.success("Đã lưu chi phí xử lý thuốc")
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const save = () =>
    mutation.mutate(
      HERB_USAGE_METHOD_OPTIONS.map((option) => ({
        usageMethod: option.value,
        fee: current(option.value),
      }))
    )

  return (
    <div className="max-w-2xl">
      <p className="mb-4 text-sm text-slate-500">
        Chi phí xử lý thuốc theo cách dùng. Khi bác sĩ chọn cách dùng trong đơn
        thuốc, ô Phí được điền sẵn theo bảng này (vẫn sửa tay được cho từng
        đơn). Đơn đã lưu không bị đổi giá.
      </p>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-2.5">Cách dùng</th>
              <th className="px-4 py-2.5 text-right">Chi phí (đ)</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              HERB_USAGE_METHOD_OPTIONS.map((option) => (
                <tr key={option.value} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="ml-auto h-8 w-32" />
                  </td>
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td
                  colSpan={2}
                  className="px-4 py-8 text-center text-sm text-red-600"
                >
                  Không tải được chi phí xử lý thuốc. Vui lòng thử lại.
                </td>
              </tr>
            ) : (
              HERB_USAGE_METHOD_OPTIONS.map((option) => (
                <tr key={option.value} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {option.label}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <MoneyInput
                      aria-label={`Chi phí xử lý thuốc ${option.label}`}
                      min={0}
                      max={1_000_000_000}
                      value={current(option.value)}
                      onChange={(next) =>
                        setDraft((prev) => ({ ...prev, [option.value]: next }))
                      }
                      className="ml-auto h-9 w-40 text-right"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => setDraft({})}
          disabled={!isDirty || mutation.isPending}
        >
          Hoàn tác
        </Button>
        <Button
          onClick={save}
          disabled={!isDirty || mutation.isPending || isLoading || isError}
        >
          {mutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Lưu"
          )}
        </Button>
      </div>
    </div>
  )
}
