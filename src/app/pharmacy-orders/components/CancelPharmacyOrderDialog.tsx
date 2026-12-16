import { useState } from "react"

import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

/** Hủy phiếu dược: bắt buộc lý do. Chỉ render khi mở để lý do reset mỗi lần. */
export function CancelPharmacyOrderDialog({
  open,
  onOpenChange,
  defaultReason = "",
  description,
  loading,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultReason?: string
  description?: string
  loading?: boolean
  onConfirm: (reason: string) => void
}) {
  const [reason, setReason] = useState(defaultReason)
  const [touched, setTouched] = useState(false)

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title="Hủy phiếu dược?"
      description={description}
      submitText="Hủy phiếu"
      cancelText="Quay lại"
      loading={loading}
      onSubmit={() => {
        setTouched(true)
        if (reason.trim()) onConfirm(reason.trim())
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="cancel-pharmacy-reason">Lý do hủy</Label>
        <Textarea
          id="cancel-pharmacy-reason"
          rows={3}
          maxLength={1000}
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        {touched && !reason.trim() ? (
          <p className="text-xs text-red-600">Vui lòng nhập lý do hủy.</p>
        ) : null}
      </div>
    </DialogCommon>
  )
}
