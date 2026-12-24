import { useEffect, useState } from "react"

import type { PrescriptionSlipData } from "./build-prescription-slip"

/** In tờ đơn thuốc: chỉ #prescription-slip-print hiện, phần còn lại của trang bị ẩn. */
export function printPrescriptionSlip() {
  document.body.dataset.printing = "prescription-slip"
  window.addEventListener(
    "afterprint",
    () => delete document.body.dataset.printing,
    { once: true }
  )
  window.print()
}

/** Gắn tờ phiếu ẩn, in sau khi React vẽ xong. rAF bị hủy khi Strict Mode chạy effect 2 lần. */
export function usePrintPrescriptionSlip() {
  const [data, setData] = useState<PrescriptionSlipData | null>(null)

  useEffect(() => {
    if (!data) return
    const frame = requestAnimationFrame(() => {
      printPrescriptionSlip()
    })
    return () => cancelAnimationFrame(frame)
  }, [data])

  return { data, printSlip: setData }
}
