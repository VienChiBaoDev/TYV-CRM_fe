import { Fragment, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

/**
 * Hiện `initial` dòng đầu (mặc định 10); nếu còn nhiều hơn thì có nút
 * "Xem thêm n" để mở hết và "Thu gọn" để quay lại. Dùng được cho cả dòng bảng lẫn danh sách thường.
 *
 * Component trả về một fragment gồm các dòng do `render` dựng, rồi đến nút, nên đặt thẳng
 * vào `<tbody>`, `<ul>` hay `<div>` đều được. Nút `<button>` không hợp lệ trực tiếp trong `<tbody>`
 * hay `<ul>`, vì vậy `wrapToggle` cho phép bọc nút, ví dụ trong bảng:
 * `wrapToggle={(btn) => <tr><td colSpan={4}>{btn}</td></tr>}`, trong danh sách: `(btn) => <li>{btn}</li>`.
 * Mỗi dòng được bọc sẵn bằng fragment có `key` theo vị trí nên `render` không cần tự gắn `key`.
 */
export function ExpandableRows<T>({
  rows,
  initial = 10,
  render,
  wrapToggle,
}: {
  rows: T[]
  initial?: number
  render: (row: T) => ReactNode
  wrapToggle?: (toggle: ReactNode) => ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const remaining = rows.length - initial
  const visible = expanded ? rows : rows.slice(0, initial)

  const toggle =
    remaining > 0 ? (
      <Button
        type="button"
        variant="ghost"
        size="lg"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        {expanded ? "Thu gọn" : `Xem thêm ${remaining}`}
      </Button>
    ) : null

  return (
    <>
      {visible.map((row, index) => (
        <Fragment key={index}>{render(row)}</Fragment>
      ))}
      {toggle ? (wrapToggle ? wrapToggle(toggle) : toggle) : null}
    </>
  )
}
