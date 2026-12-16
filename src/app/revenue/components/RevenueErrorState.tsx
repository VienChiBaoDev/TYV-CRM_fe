import axios from "axios"
import { AlertCircle } from "lucide-react"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

interface RevenueErrorStateProps {
  error: unknown
  onReset: () => void
  onRetry: () => void
}

/** 400 = bộ lọc sai (BE báo lý do) → "Xoá lọc"; lỗi khác → "Thử lại". */
export function RevenueErrorState({ error, onReset, onRetry }: RevenueErrorStateProps) {
  const isBadRequest =
    axios.isAxiosError(error) && error.response?.status === 400

  return (
    <Alert variant="destructive" className="mt-4">
      <AlertCircle />
      <AlertTitle>
        {isBadRequest ? "Bộ lọc không hợp lệ" : "Không tải được dữ liệu doanh thu"}
      </AlertTitle>
      <AlertDescription className="flex flex-wrap items-center gap-3">
        {isBadRequest && <span>{getApiErrorMessage(error)}</span>}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={isBadRequest ? onReset : onRetry}
        >
          {isBadRequest ? "Xoá lọc" : "Thử lại"}
        </Button>
      </AlertDescription>
    </Alert>
  )
}
