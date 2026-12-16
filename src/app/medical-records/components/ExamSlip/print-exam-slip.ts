/** In phiếu khám bệnh: chỉ bản in #exam-slip-print hiện ra, phần còn lại của trang bị ẩn. */
export function printExamSlip() {
  document.body.dataset.printing = "exam-slip"
  window.addEventListener(
    "afterprint",
    () => delete document.body.dataset.printing,
    { once: true }
  )
  window.print()
}
