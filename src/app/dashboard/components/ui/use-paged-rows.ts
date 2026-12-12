import { useState } from "react"

/** Phần trạng thái trang mà `ListFooter` cần để vẽ chữ "từ–đến / n" và nút chuyển trang. */
export interface PagerState {
  /** Trang hiện tại, tính từ 1. */
  page: number
  /** Số trang, tối thiểu 1 (danh sách rỗng vẫn có 1 trang). */
  pageCount: number
  /** Số dòng đang lọc (không phải số dòng BE có). */
  total: number
  /** Dòng đầu và dòng cuối của trang, tính từ 1; danh sách rỗng thì cả hai là 0. */
  from: number
  to: number
  canPrev: boolean
  canNext: boolean
  prev: () => void
  next: () => void
}

export interface PagedRows<T> extends PagerState {
  /** Các dòng của trang hiện tại, tối đa `pageSize`. */
  rows: T[]
}

function sameKeys(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((item, i) => Object.is(item, b[i]))
}

/**
 * Chia `rows` thành trang `pageSize` dòng. Đổi một giá trị trong `resetKeys` (tab đang mở, ô tìm kiếm...) thì quay lại trang 1;
 * danh sách ngắn đi thì trang lùi về trang cuối còn dòng và nhớ luôn trang đó (danh sách dài ra lại cũng không nhảy về trang cũ).
 * Danh sách chỉ có link "Xem tất cả" cũng dùng hook này, chỉ không gọi `next` / `prev`, để luôn lấy `pageSize` dòng đầu.
 */
export function usePagedRows<T>(
  rows: readonly T[],
  pageSize: number,
  resetKeys: readonly unknown[] = []
): PagedRows<T> {
  const [state, setState] = useState({ index: 0, keys: resetKeys })
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))

  // Chỉnh trạng thái ngay trong lần vẽ này (không qua effect) để không lộ một lần vẽ sai trang:
  // đổi khoá thì về trang 1, trang vượt số trang hiện có thì lưu lại trang cuối.
  const keysChanged = !sameKeys(state.keys, resetKeys)
  const current = keysChanged ? 0 : Math.min(state.index, pageCount - 1)
  if (keysChanged || current !== state.index) {
    setState({ index: current, keys: keysChanged ? resetKeys : state.keys })
  }

  const start = current * pageSize
  const pageRows = rows.slice(start, start + pageSize)

  return {
    rows: pageRows,
    page: current + 1,
    pageCount,
    total: rows.length,
    from: pageRows.length > 0 ? start + 1 : 0,
    to: start + pageRows.length,
    canPrev: current > 0,
    canNext: current < pageCount - 1,
    prev: () =>
      setState((prev) => ({ ...prev, index: Math.max(0, prev.index - 1) })),
    next: () =>
      setState((prev) => ({
        ...prev,
        index: Math.min(pageCount - 1, prev.index + 1),
      })),
  }
}
