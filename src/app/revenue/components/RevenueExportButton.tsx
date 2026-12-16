import { useMutation } from "@tanstack/react-query"
import { FileDown, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { downloadRevenueExport } from "../services/revenue-api"
import type { RevenueParams, RevenueSummary } from "../types/revenue"
import { readBlobErrorMessage, saveBlob } from "../utils/download-blob"

interface RevenueExportButtonProps {
  /** Bộ lọc đã áp dụng (không phải bản nháp đang gõ). */
  params: RevenueParams
  summary?: RevenueSummary
}

/** BE dựng file .xlsx theo bộ lọc; FE chỉ tải về. */
export function RevenueExportButton({ params, summary }: RevenueExportButtonProps) {
  const exportMutation = useMutation({
    mutationFn: async (range: { from: string; to: string }) => {
      const blob = await downloadRevenueExport(params)
      saveBlob(blob, `doanh-thu_${range.from}_${range.to}.xlsx`)
    },
    onSuccess: () => toast.success("Đã xuất file Excel"),
    onError: async (error) => toast.error(await readBlobErrorMessage(error)),
  })

  return (
    <Button
      type="button"
      variant="outline"
      className="h-9"
      disabled={!summary || exportMutation.isPending}
      onClick={() => summary && exportMutation.mutate({ from: summary.from, to: summary.to })}
    >
      {exportMutation.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <FileDown className="h-4 w-4" />
      )}
      Xuất Excel
    </Button>
  )
}
