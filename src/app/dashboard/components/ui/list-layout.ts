/**
 * Kích thước cố định của danh sách trong thẻ dashboard (spec dashboard 5.8). Số px dùng để giữ chỗ
 * cho thân danh sách; class Tailwind phải là chuỗi nguyên văn nên có cả hai dạng, giữ khớp nhau.
 *
 * Bảng dòng cố định là `CompactDataTable` (`src/components/data-table/`, `table-fixed`) đặt trong `FixedList` có `minWidthClass`
 * (ví dụ `"min-w-[560px]"`; min-w nằm ở `FixedList` chứ không ở bảng, để điện thoại cuộn ngang trong thẻ mà khung vẫn giữ chiều cao),
 * nhận `LIST_TABLE_CLASSES` (đầu bảng, dòng, ô). Cột của bảng là file `*-table-columns.tsx` cạnh widget; bề rộng đặt ở `meta.width`:
 * cột "Khách" / "Bệnh nhân" KHÔNG đặt độ rộng nên lấy hết phần dư (màn rộng thì không cắt tên); cột nội dung ngắn
 * (giờ, SĐT, nhãn, nút) đặt px vừa nội dung; cột chữ phụ (Chi tiết, Đang ở bước) đặt % nhỏ để cùng co dãn.
 * Bảng ít cột mà nhiều ô phụ (Khách sắp đến, Khách tôi đang chăm sóc, Cần gọi tái khám) đặt % cho mọi cột để chỗ dư chia đều.
 */

/** Dòng bảng: tên + mã hai dòng, nút 36px, hoặc hai nhãn trạng thái xếp dọc. */
export const LIST_ROW_HEIGHT = 56
export const LIST_ROW_CLASS = "h-14"

/** Dòng danh sách gọn (không phải bảng): ô giờ hoặc ô tròn bên trái, tên và nhãn bên phải. */
export const LIST_ITEM_HEIGHT = 52
export const LIST_ITEM_CLASS = "h-[52px]"

/** Hàng tiêu đề bảng, khớp `TABLE_HEAD_CLASS` (`h-9`). */
export const LIST_HEAD_HEIGHT = 36
export const TABLE_HEAD_CLASS =
  "h-9 px-2 text-xs font-medium text-muted-foreground"

/** Ô của bảng có dòng cố định: đệm dọc 4px, nên nội dung tối đa 48px (dòng cao 56px): hai dòng chữ 20px hoặc hai nhãn 22px. */
export const LIST_CELL_CLASS = "px-2 py-1"

/** Ba class của `CompactDataTable` trong thẻ dashboard: đầu bảng cao 36px, dòng 56px, ô đệm dọc 4px. Bảng dòng khác chiều cao ghi đè `rowClassName`. */
export const LIST_TABLE_CLASSES = {
  headClassName: TABLE_HEAD_CLASS,
  rowClassName: LIST_ROW_CLASS,
  cellClassName: LIST_CELL_CLASS,
} as const
