import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export interface CompactDataTableProps<TData> {
  columns: ColumnDef<TData>[]
  /** Mọi dòng khi cắt trang ở client, hoặc các dòng của trang hiện tại khi có `rowCount`. */
  data: TData[]
  /** Tổng số dòng trên server khi nơi gọi tự tải từng trang. */
  rowCount?: number
  /** Khoá ổn định của dòng; không dùng chỉ số mảng. */
  getRowId: (row: TData) => string
  /**
   * Trang đang xem, do nơi gọi giữ (với dashboard là `usePagedRows`). Bảng chỉ đọc giá trị này,
   * không tự đổi trang và không tự về trang 1 khi `data` đổi (`autoResetPageIndex: false`).
   */
  pagination: PaginationState
  /** Class của mọi ô tiêu đề (chiều cao, đệm, cỡ chữ). */
  headClassName?: string
  /** Class của mọi dòng thân (chiều cao dòng). */
  rowClassName?: string
  /** Class của mọi ô thân (đệm); từng cột thêm class qua `meta.cellClassName`. */
  cellClassName?: string
}

/**
 * Bảng gọn cho thẻ có khung cố định (dashboard): cùng TanStack Table như `DataTable` nhưng không có tiêu đề, khung viền,
 * câu rỗng hay phân trang tự vẽ. Khi có `rowCount`, dữ liệu đã được server cắt trang.
 * Bố cục `table-fixed`: bề rộng cột lấy từ `meta.width` của cột (px hoặc %), cột không đặt thì lấy phần dư;
 * bề rộng đổi theo cỡ màn hình thì đặt bằng class Tailwind ở `meta.headClassName` (ví dụ `w-[116px] 2xl:w-[15.5%]`).
 * Tiêu đề cột là `header` của `ColumnDef`, nên chữ chỉ dành cho trình đọc màn hình viết bằng `<span className="sr-only">`.
 * Câu rỗng và thanh chuyển trang do nơi gọi dựng (xem `FixedList`, `ListFooter` của dashboard); bảng rỗng chỉ có hàng tiêu đề.
 */
export function CompactDataTable<TData>({
  columns,
  data,
  rowCount,
  getRowId,
  pagination,
  headClassName,
  rowClassName,
  cellClassName,
}: CompactDataTableProps<TData>) {
  // Cùng hook với DataTable nên cùng cảnh báo của React Compiler; bảng này không truyền hàm của `table` xuống component memo.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: rowCount !== undefined,
    rowCount,
    state: { pagination },
    autoResetPageIndex: false,
  })

  return (
    <Table className="table-fixed">
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              const width = header.column.columnDef.meta?.width
              return (
                <TableHead
                  key={header.id}
                  className={cn(
                    headClassName,
                    header.column.columnDef.meta?.headClassName
                  )}
                  style={width ? { width } : undefined}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              )
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id} className={rowClassName}>
            {row.getVisibleCells().map((cell) => (
              <TableCell
                key={cell.id}
                className={cn(
                  cellClassName,
                  cell.column.columnDef.meta?.cellClassName
                )}
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
