import type { ColumnDef, RowData } from "@tanstack/react-table"

declare module "@tanstack/react-table" {
  // TData và TValue phải khai báo đúng như bản gốc của TanStack dù không dùng tới.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** `CompactDataTable`: bề rộng cột (giá trị CSS, px hoặc %). Không đặt thì cột lấy phần dư của bảng. */
    width?: string
    /**
     * `CompactDataTable`: class thêm cho ô tiêu đề của cột này. Dùng khi bề rộng phải đổi theo cỡ màn hình
     * (ví dụ `w-[116px] 2xl:w-[15.5%]`), điều mà `width` (style nội tuyến) không làm được; không đặt cả `width` lẫn
     * bề rộng ở đây cho cùng một cột, vì style nội tuyến luôn thắng class.
     */
    headClassName?: string
    /** `CompactDataTable`: class thêm cho ô thân của cột này (ô tiêu đề dùng `headClassName` của bảng). */
    cellClassName?: string
  }
}

export interface DataTableProps<TData, TValue> {
  title?: string
  actions?: React.ReactNode
  classNameTable?: string
  columns: ColumnDef<TData, TValue>[]
  data: TData[]

  loading?: boolean

  pageIndex?: number
  pageSize?: number
  pageCount?: number

  onPageChange?: (page: number) => void
}
