import { ChevronLeft, ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import type { PagerState } from "./use-paged-rows"

/**
 * Thanh đáy của danh sách khung cố định, luôn có và luôn cao 48px dù chỉ một trang.
 * Trái: "{từ}–{đến} / {n}", thêm " · đã tải a/b" khi BE đã cắt danh sách (`capped.loaded < capped.total`);
 * thẻ không có danh sách để đếm dòng (chỉ có số liệu và link) thì bỏ `paged` và ghi câu `summary`.
 * Phải: link "Xem tất cả →" khi có `linkTo` (danh sách có trang riêng), không thì nút ‹ trang/số trang ›
 * cao 36px, khoá khi hết trang (một trang thì cả hai nút đều khoá).
 * `label` là tên danh sách ("tái khám tới hạn"), đưa vào nhãn đọc màn hình của nút chuyển trang và của link để các thanh đáy
 * trên cùng một trang không trùng tên nhau.
 */
export function ListFooter({
  paged,
  summary,
  capped,
  linkTo,
  linkLabel = "Xem tất cả →",
  label,
}: {
  /** Bắt buộc khi không có `linkTo` (cần nút chuyển trang). */
  paged?: PagerState
  summary?: string
  /** `loaded` là số dòng FE có, `total` là số đầy đủ BE báo. */
  capped?: { loaded: number; total: number }
  linkTo?: string
  linkLabel?: string
  label?: string
}) {
  const range = !paged
    ? ""
    : paged.total === 0
      ? "0 / 0"
      : `${paged.from}–${paged.to} / ${paged.total}`
  const text =
    summary ??
    (capped && capped.loaded < capped.total
      ? `${range} · đã tải ${capped.loaded}/${capped.total}`
      : range)

  return (
    <div className="mt-3 flex h-12 shrink-0 items-center justify-between gap-3 border-t pt-2">
      <p
        title={text}
        className="min-w-0 truncate text-xs text-muted-foreground tabular-nums"
      >
        {text}
      </p>
      {linkTo ? (
        <Link
          to={linkTo}
          aria-label={label ? `Xem tất cả ${label}` : undefined}
          className="inline-flex h-9 shrink-0 items-center text-sm font-medium text-primary hover:underline"
        >
          {linkLabel}
        </Link>
      ) : paged ? (
        <nav
          aria-label={label ? `Chuyển trang, ${label}` : "Chuyển trang"}
          className="flex shrink-0 items-center gap-1"
        >
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label="Trang trước"
            disabled={!paged.canPrev}
            onClick={paged.prev}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span
            aria-live="polite"
            className="min-w-12 text-center text-xs tabular-nums"
          >
            {paged.page}/{paged.pageCount}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label="Trang sau"
            disabled={!paged.canNext}
            onClick={paged.next}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </div>
  )
}
