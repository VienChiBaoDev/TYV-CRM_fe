/** In phiếu xuất kho: chỉ #transfer-slip-print hiện, phần còn lại của trang bị ẩn. */
export function printTransferSlip() {
  const appTitle = document.title
  // Trình duyệt in tên tab lên đầu trang giấy.
  document.title = "Hoà Y Viên"
  document.body.dataset.printing = "transfer-slip"
  window.addEventListener(
    "afterprint",
    () => {
      document.title = appTitle
      delete document.body.dataset.printing
    },
    { once: true }
  )
  window.print()
}
