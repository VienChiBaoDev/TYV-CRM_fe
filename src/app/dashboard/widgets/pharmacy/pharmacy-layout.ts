/** Số dòng của "Phiếu cần xử lý" và của "Đã gửi gần đây" (spec dashboard 5.8). */
export const QUEUE_PAGE_SIZE = 6
export const RECENT_SHIPPED_PAGE_SIZE = 5

/**
 * Dòng của "Phiếu cần xử lý": có nút thao tác thì cao 72px (nhãn trạng thái xếp trên nút 36px trong cùng một ô,
 * để bảng vừa thẻ ở 1280px); không có nút thì 56px như các bảng khác.
 */
export const QUEUE_ROW_HEIGHT_WITH_ACTION = 72
export const QUEUE_ROW_CLASS_WITH_ACTION = "h-[72px]"

/** Dòng của "Đã gửi gần đây": tên khách và "mã · bài thuốc" hai dòng, giờ gửi bên phải. */
export const RECENT_ROW_HEIGHT = 44
export const RECENT_ROW_CLASS = "h-11"

/** Chiều cao tối thiểu của biểu đồ gửi 7 ngày (thẻ giãn theo cột trái). */
export const SHIPPED_CHART_HEIGHT = 140
