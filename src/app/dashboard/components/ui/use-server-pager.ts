import type { PaginatedMeta } from "@/types/pagination"
import type { PagerState } from "./use-paged-rows"

/** Chân bảng theo trang server trả. Khóa nút khi bảng đang giữ dữ liệu của truy vấn trước. */
export function useServerPager(
  page: number,
  pageSize: number,
  meta: PaginatedMeta | undefined,
  setPage: (page: number) => void,
  isPlaceholderData: boolean
): PagerState {
  const total = meta?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  if (meta && !isPlaceholderData && page > pageCount) {
    // Dữ liệu có thể giảm khi tải lại; chuyển về trang cuối còn tồn tại.
    setPage(pageCount)
  }

  const displayedPage = Math.min(meta?.page ?? page, pageCount)
  return {
    page: displayedPage,
    pageCount,
    total,
    from: total > 0 ? (displayedPage - 1) * pageSize + 1 : 0,
    to: Math.min(displayedPage * pageSize, total),
    canPrev: Boolean(meta) && !isPlaceholderData && displayedPage > 1,
    canNext: Boolean(meta) && !isPlaceholderData && displayedPage < pageCount,
    prev: () => setPage(displayedPage - 1),
    next: () => setPage(displayedPage + 1),
  }
}
