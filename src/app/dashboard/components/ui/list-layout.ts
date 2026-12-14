/**
 * Kích thước cố định của danh sách trong thẻ dashboard (spec dashboard 5.8). Số px dùng để giữ chỗ
 * cho thân danh sách; class Tailwind phải là chuỗi nguyên văn nên có cả hai dạng, giữ khớp nhau.
 *
 * Cột của bảng dòng cố định: `<Table className="table-fixed">` đặt trong `FixedList` có `minWidthClass` (ví dụ `"min-w-[560px]"`;
 * min-w nằm ở `FixedList` chứ không ở `<Table>`, để điện thoại cuộn ngang trong thẻ mà khung vẫn giữ chiều cao);
 * cột "Khách" / "Bệnh nhân" KHÔNG đặt độ rộng nên lấy hết phần dư (màn rộng thì không cắt tên); cột nội dung ngắn
 * (giờ, SĐT, nhãn, nút) đặt px vừa nội dung; cột chữ phụ (Chi tiết, Đang ở bước) đặt % nhỏ để cùng co dãn.
 * Bảng ít cột mà nhiều ô phụ (Khách sắp đến, Khách tôi đang chăm sóc) đặt % cho cả cột tên để chỗ dư chia đều.
 */

/** Dòng bảng: tên + mã hai dòng, nút 36px, hoặc hai nhãn trạng thái xếp dọc. */
export const LIST_ROW_HEIGHT = 56
export const LIST_ROW_CLASS = "h-14"

/** Dòng danh sách gọn (không phải bảng): ô giờ hoặc ô tròn bên trái, tên và nhãn bên phải. */
export const LIST_ITEM_HEIGHT = 52
export const LIST_ITEM_CLASS = "h-[52px]"

/** Hàng tiêu đề bảng, khớp `TABLE_HEAD_CLASS` (`h-9`). */
export const LIST_HEAD_HEIGHT = 36

/** Ô của bảng có dòng cố định: đệm dọc 4px, nên nội dung tối đa 48px (dòng cao 56px): hai dòng chữ 20px hoặc hai nhãn 22px. */
export const LIST_CELL_CLASS = "px-2 py-1"
